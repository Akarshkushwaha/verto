"""Whole pull requests through the pipeline, with GitHub, the LLM and notifications faked."""
import asyncio
import datetime
import json

import httpx
import pytest

import pipeline
from db import SessionLocal
from models import CustomRule, DeployCheck, Incident, UserInstallation, utcnow
from services import DiscordService, SlackService
from tests.conftest import make_patch


class FakeGitHub:
    def __init__(self, files, contents=None):
        self.files, self.contents = files, contents or {}
        self.statuses, self.comments, self.suggestions, self.fail = [], [], [], set()

    def get_pr_details(self, inst, repo, number):
        return {"files": self.files, "filenames": [f["filename"] for f in self.files], "pr_title": "T",
                "branch": "b", "base_branch": "main", "head_sha": "x"}

    def get_file_content(self, inst, repo, path, ref):
        return self.contents.get(path)

    def key_history(self, *a, **k):
        return []

    def set_commit_status(self, inst, repo, sha, state, description, context=""):
        if "status" in self.fail:
            raise RuntimeError("403")
        self.statuses.append(state)

    def upsert_pr_comment(self, inst, repo, number, body):
        if "comment" in self.fail:
            raise RuntimeError("403")
        self.comments.append(body)

    def post_suggestion(self, *args):
        self.suggestions.append(args[4:8])


@pytest.fixture
def run(monkeypatch):
    async def summarize(self, *a):
        return None

    async def fix(self, snippet, *a):
        return "FIXED"
    monkeypatch.setattr(pipeline.LLMService, "summarize", summarize)
    monkeypatch.setattr(pipeline.LLMService, "fix_snippet", fix)
    monkeypatch.delenv("SLACK_WEBHOOK_URL", raising=False)
    monkeypatch.delenv("DISCORD_WEBHOOK_URL", raising=False)

    def go(gh, number=1, sha="abc", inst=111):
        monkeypatch.setattr(pipeline, "github_service", gh)
        asyncio.run(pipeline.process_pull_request({
            "repository": {"full_name": "o/r"}, "installation": {"id": inst},
            "pull_request": {"number": number, "head": {"sha": sha}}}))
    return go


def runs():
    db = SessionLocal()
    try:
        return [(r.status, len(r.results)) for r in db.query(DeployCheck).order_by(DeployCheck.id)]
    finally:
        db.close()


def add(*rows):
    db = SessionLocal()
    db.add_all(rows)
    db.commit()
    db.close()


N1 = {"filename": "api.py", "status": "modified", "patch": make_patch(1, [
    "+for o in orders:", "+    o.user = db.query(User).get(o.user_id)"])}
README = {"filename": "README.md", "status": "modified", "patch": make_patch(1, ["+hello"])}


def test_risky_pr_is_held_with_comment_and_fix(run):
    gh = FakeGitHub([N1], {"api.py": "for o in orders:\n    o.user = db.query(User).get(o.user_id)\n"})
    run(gh)
    assert gh.statuses == ["pending", "failure"] and runs() == [("failed", 8)]
    assert "DANGER" in gh.comments[0] and gh.suggestions == [("api.py", 1, 2, "FIXED")]


def test_redelivery_never_leaves_the_commit_pending(run):
    gh = FakeGitHub([README])
    run(gh)
    run(gh)
    assert gh.statuses == ["pending", "success"] and len(runs()) == 1


def test_same_commit_in_a_second_pr_gets_its_own_report(run):
    gh = FakeGitHub([README])
    run(gh, number=1)
    run(gh, number=2)
    assert len(gh.comments) == 2 and len(runs()) == 2


@pytest.mark.parametrize("status,age,retried", [("error", 0, True), ("pending", 60, True), ("pending", 1, False)])
def test_broken_runs_can_be_retried(run, status, age, retried):
    add(DeployCheck(installation_id="111", repo_name="o/r", pr_number=1, commit_sha="abc", status=status,
                    created_at=utcnow() - datetime.timedelta(minutes=age)))
    run(FakeGitHub([README]))
    assert runs() == ([("success", 8)] if retried else [("pending", 0)])


def test_results_survive_when_github_refuses_the_comment(run):
    gh = FakeGitHub([README])
    gh.fail = {"comment"}
    run(gh)
    assert runs() == [("success", 8)] and gh.statuses[-1] == "success"


def test_crash_is_recorded_as_error(run):
    gh = FakeGitHub([README])
    gh.get_pr_details = lambda *a: 1 / 0
    run(gh)
    assert runs() == [("error", 0)] and gh.statuses[-1] == "error"


def test_rules_and_incidents_apply_to_all_installations_of_the_user_only(run):
    add(UserInstallation(clerk_user_id="a", github_installation_id="111"),
        UserInstallation(clerk_user_id="a", github_installation_id="222"),
        UserInstallation(clerk_user_id="b", github_installation_id="333"),
        CustomRule(installation_id="111", name="no hello", regex_pattern="^hello$", failure_level="danger", is_active=True),
        Incident(installation_id="111", config_key="POOL", severity="P0", safe_max=10))
    env = {"filename": ".env", "status": "modified", "patch": make_patch(1, ["+first", "+hello", "+POOL=50"])}
    for inst, sha in ((222, "x"), (333, "y")):
        run(FakeGitHub([env]), inst=inst, sha=sha)
    db = SessionLocal()
    bad = [sorted(r.check_name for r in c.results if r.status == "danger") for c in db.query(DeployCheck).order_by(DeployCheck.id)]
    db.close()
    assert bad == [["Config Archaeology", "Custom Rule Scanner"], []]


@pytest.mark.parametrize("service", [SlackService, DiscordService])
def test_notifications_are_bounded_harmless_and_keep_the_url_out_of_logs(service, monkeypatch, caplog):
    sent = []
    real = httpx.AsyncClient

    def handler(request):
        sent.append(json.loads(request.content))
        return httpx.Response(404)
    monkeypatch.setattr(httpx, "AsyncClient", lambda **k: real(transport=httpx.MockTransport(handler)))
    results = [{"check_name": f"c{i}", "status": "danger", "finding": "x <!channel> " * 200} for i in range(8)]
    asyncio.run(service("https://hooks.example/SECRET").send_notification(
        {"repo_name": "r" * 200, "pr_number": 1, "pr_title": "<!channel> @everyone"}, results,
        {"status": "DANGER", "confidence_score": 1, "summary_text": "y" * 5000}))
    msg = sent[0]
    if service is SlackService:
        assert "<!channel>" not in json.dumps(msg)
        assert len(msg["blocks"][0]["text"]["text"]) <= 150
        assert all(len(b["text"]["text"]) <= 3000 for b in msg["blocks"][1:] if "text" in b)
    else:
        assert len(msg["content"]) <= 2000 and msg["content"].endswith("/dashboard/history)")
        assert msg["allowed_mentions"] == {"parse": []}
    warnings = [r.getMessage() for r in caplog.records if r.name == "verto.notify"]
    assert "404" in warnings[0] and "SECRET" not in warnings[0]
