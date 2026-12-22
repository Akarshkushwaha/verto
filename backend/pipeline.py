"""The pull request analysis pipeline, run as a background task after a webhook is accepted.

  webhook -> pending status -> fetch PR -> run checks (concurrently) -> deterministic verdict
          -> persist -> commit status + PR comment -> LLM auto-fix suggestions -> Slack/Discord
"""
import asyncio
import datetime
import logging
import os
from typing import Any

from checks import CheckRunner
from crypto import decrypt_secret
from db import SessionLocal
from models import CheckResult, DeployCheck, UserInstallation, utcnow
from scoring import fallback_summary, verdict
from services import DiscordService, GitHubService, LLMService, SlackService
from services.github_service import RepoContext

logger = logging.getLogger("verto.pipeline")

check_runner = CheckRunner()
github_service = GitHubService()

FIX_CONTEXT_LINES = 15
MAX_AUTO_FIXES = 2
STALE_AFTER = datetime.timedelta(minutes=15)  # a pending run this old was killed by a restart


def _load_installation_settings(installation_id: str) -> dict:
    db = SessionLocal()
    try:
        rows = db.query(UserInstallation).filter(
            UserInstallation.github_installation_id == installation_id).order_by(UserInstallation.id).all()
        inst = rows[0] if rows else None
        # Several teammates can link the same installation; use whichever of them saved an LLM key.
        llm = next((r for r in rows if r.llm_provider), None)
        return {
            "llm": LLMService(decrypt_secret(llm.llm_api_key), llm.llm_provider, llm.llm_model, own_key=True)
            if llm else LLMService.shared(),
            "vercel_access_token": decrypt_secret(inst.vercel_access_token) if inst else None,
            "vercel_project_id": inst.vercel_project_id if inst else None,
            # No server-wide default: that would send one user's results to someone else's channel.
            "slack_webhook_url": inst.slack_webhook_url if inst else None,
            "discord_webhook_url": inst.discord_webhook_url if inst else None,
            "disabled_checks": (inst.disabled_checks or []) if inst else [],
        }
    finally:
        db.close()


def is_stale(run: DeployCheck) -> bool:
    return run.status == "pending" and run.created_at is not None and utcnow() - run.created_at > STALE_AFTER


def _start_run(installation_id: str, repo: str, pr_number: int, sha: str) -> int | None:
    """Idempotency: GitHub redelivers webhooks and fires `reopened`/`synchronize` for the same
    SHA. One run per (installation, repo, PR, commit). Returns None if it is already handled; a run
    that failed with an error or was cut off by a restart is started again."""
    db = SessionLocal()
    try:
        run = db.query(DeployCheck).filter(DeployCheck.installation_id == installation_id,
                                           DeployCheck.repo_name == repo, DeployCheck.pr_number == pr_number,
                                           DeployCheck.commit_sha == sha).first()
        if run:
            if run.status != "error" and not is_stale(run):
                return None
            run.status, run.created_at, run.results = "pending", utcnow(), []
            db.commit()
            return run.id
        run = DeployCheck(installation_id=installation_id, repo_name=repo, pr_number=pr_number,
                          commit_sha=sha, status="pending")
        db.add(run)
        db.commit()
        return run.id
    finally:
        db.close()


def _finish_run(run_id: int, status: str, v: dict | None, summary: str | None, results: list) -> None:
    db = SessionLocal()
    try:
        run = db.get(DeployCheck, run_id)
        run.status = status
        if v:
            run.confidence_score = v["confidence_score"]
        run.summary_text = summary
        for r in results:
            run.results.append(CheckResult(check_name=r.check_name, status=r.status,
                                           details={"finding": r.finding, "recommendation": r.recommendation,
                                                    "raw_data": r.raw_data}))
        db.commit()
    finally:
        db.close()


def _report_markdown(v: dict, summary: str, results: list) -> str:
    badge = {"SAFE": "SAFE", "CAUTION": "CAUTION", "DANGER": "DANGER"}[v["status"]]
    icon = {"safe": "✅", "caution": "⚠️", "danger": "🔴"}
    lines = [f"## Verto Deploy Check: {badge}", "",
             f"**Confidence score:** {v['confidence_score']}/100", "", "### Summary", summary, "",
             "### Check results", "| | Check | Finding |", "|---|---|---|"]
    for r in results:
        lines.append(f"| {icon[r.status]} | {r.check_name} | {' '.join(r.finding.replace('|', '/').split())} |")
    dashboard = os.environ.get("DASHBOARD_URL", "https://verto-phi.vercel.app")
    lines += ["", f"[Full report]({dashboard}/dashboard/history)"]
    return "\n".join(lines)


async def _auto_fix(llm: LLMService, results: list, installation_id: int, repo: str, pr_number: int, sha: str) -> None:
    """For auto-fixable findings, ask the LLM to rewrite exactly the flagged lines and post a
    GitHub suggestion over that range, so the author can apply it with one click."""
    fixable = [r for r in results if r.raw_data.get("auto_fixable")][:MAX_AUTO_FIXES]
    for r in fixable:
        path, start, end = r.raw_data["affected_file"], r.raw_data["start_line"], r.raw_data["line_number"]
        try:
            source = await asyncio.to_thread(github_service.get_file_content, installation_id, repo, path, sha)
            if not source:
                continue
            file_lines = source.splitlines()
            snippet = "\n".join(file_lines[start - 1:end])
            context = "\n".join(file_lines[max(0, start - 1 - FIX_CONTEXT_LINES):end + FIX_CONTEXT_LINES])
            language = "python" if path.endswith(".py") else "typescript"
            fix = await llm.fix_snippet(snippet, context, r.finding, language)
            if fix:
                await asyncio.to_thread(github_service.post_suggestion, installation_id, repo, pr_number, sha,
                                        path, start, end, fix,
                                        "Possible N+1 query: this loop queries the database on every iteration. "
                                        "Suggested batched version (review before applying):")
        except Exception:  # noqa: BLE001 - a failed suggestion must not fail the run
            logger.exception("Auto-fix failed for %s", path)


async def _post(what: str, func, *args) -> None:
    """One write to GitHub. If it fails, the results are already saved and the other writes still go out."""
    try:
        await asyncio.to_thread(func, *args)
    except Exception:  # noqa: BLE001
        logger.exception("Could not post %s", what)


async def process_pull_request(payload: dict[str, Any]) -> None:
    repo = payload["repository"]["full_name"]
    pr = payload["pull_request"]
    pr_number, sha = pr["number"], pr["head"]["sha"]
    installation_id = payload["installation"]["id"]
    inst_key = str(installation_id)

    run_id = await asyncio.to_thread(_start_run, inst_key, repo, pr_number, sha)
    if run_id is None:
        logger.info("Skipping %s@%s: already analysed", repo, sha[:7])
        return

    logger.info("Analysing %s#%s @ %s", repo, pr_number, sha[:7])
    # Only once we know this run will finish: a skipped redelivery must not leave the commit pending forever.
    await _post("pending status", github_service.set_commit_status, installation_id, repo, sha, "pending",
                "Verto is running pre-deployment checks...")
    try:
        details = await asyncio.to_thread(github_service.get_pr_details, installation_id, repo, pr_number)
        settings = await asyncio.to_thread(_load_installation_settings, inst_key)
        pr_data = {
            **details,
            "diff": "\n".join(l[1:] for f in details["files"] for l in (f["patch"] or "").splitlines()
                              if l.startswith("+")),
            "repo_full_name": repo,
            "installation_id": inst_key,
            "vercel_access_token": settings["vercel_access_token"],
            "vercel_project_id": settings["vercel_project_id"],
            "repo": RepoContext(github_service, installation_id, repo, sha, details["base_branch"]),
        }

        results = await check_runner.run_all(pr_data, disabled=settings["disabled_checks"])
        results_dicts = [r.model_dump() for r in results]
        v = verdict(r.status for r in results)

        pr_info = {"repo_name": repo, "pr_number": pr_number, "pr_title": details["pr_title"], "version": sha[:7]}
        llm = settings["llm"]
        summary = await llm.summarize(results_dicts, pr_info, v)
        if not summary:
            summary = fallback_summary(v, results_dicts)
            if llm.own_key:
                # Don't quietly send the code to a provider the user didn't pick; tell them instead.
                summary += f" (No AI summary: your {llm.provider['name']} key didn't work. Check it in Verto's settings.)"

        status = "failed" if v["status"] == "DANGER" else "success"
        await asyncio.to_thread(_finish_run, run_id, status, v, summary, results)

        state = "failure" if v["status"] == "DANGER" else "success"
        description = (f"{v['dangers']} blocking issue(s) found" if v["status"] == "DANGER"
                       else f"Passed ({v['cautions']} warning(s)), score {v['confidence_score']}/100")
        await _post("commit status", github_service.set_commit_status, installation_id, repo, sha, state, description)
        await _post("PR comment", github_service.upsert_pr_comment, installation_id, repo, pr_number,
                    _report_markdown(v, summary, results))

        await _auto_fix(llm, results, installation_id, repo, pr_number, sha)

        notify_summary = {**v, "summary_text": summary}
        await asyncio.gather(
            SlackService(settings["slack_webhook_url"]).send_notification(pr_info, results_dicts, notify_summary),
            DiscordService(settings["discord_webhook_url"]).send_notification(pr_info, results_dicts, notify_summary),
        )
        logger.info("Finished %s#%s: %s (%s)", repo, pr_number, v["status"], v["confidence_score"])
    except Exception:
        logger.exception("Pipeline failed for %s#%s", repo, pr_number)
        await asyncio.to_thread(_finish_run, run_id, "error", None, None, [])
        await _post("error status", github_service.set_commit_status, installation_id, repo, sha, "error",
                    "Verto hit an internal error. Close and reopen the pull request to retry.")
