import asyncio
import logging
import re
from typing import Any, Dict, Iterable

import httpx

from .base import BaseCheck, CheckResult
from .diff_utils import added_lines

logger = logging.getLogger("verto.checks.env")

CODE_EXT = (".py", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".vue", ".svelte")
ENV_REF_PATTERNS = [
    re.compile(r"process\.env\.([A-Z][A-Z0-9_]+)"),
    re.compile(r"process\.env\[\s*['\"]([A-Z][A-Z0-9_]+)['\"]\s*\]"),
    re.compile(r"import\.meta\.env\.([A-Z][A-Z0-9_]+)"),
    re.compile(r"os\.getenv\(\s*['\"]([A-Z][A-Z0-9_]+)['\"]"),
    re.compile(r"os\.environ\.get\(\s*['\"]([A-Z][A-Z0-9_]+)['\"]"),
    re.compile(r"os\.environ\[\s*['\"]([A-Z][A-Z0-9_]+)['\"]\s*\]"),
]
# Set by the runtime/platform, never declared by the user.
PLATFORM_VARS = {"NODE_ENV", "PORT", "CI", "HOME", "PATH", "PWD", "TZ", "NEXT_RUNTIME", "HOSTNAME"}
PLATFORM_PREFIXES = ("VERCEL_", "RENDER_", "GITHUB_", "RAILWAY_")
ENV_TEMPLATE_NAMES = (".env.example", ".env.sample", ".env.template")
MAX_TEMPLATE_DIRS = 12  # bound GitHub API usage per PR
ENV_KEY_RE = re.compile(r"^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=", re.M)


def referenced_env_vars(files: Iterable[dict]) -> set[str]:
    """Env vars referenced by lines this PR adds to source files."""
    found: set[str] = set()
    for f in files:
        if not f["filename"].endswith(CODE_EXT):
            continue
        for line in added_lines(f.get("patch")):
            for pattern in ENV_REF_PATTERNS:
                found.update(pattern.findall(line.text))
    return {v for v in found if v not in PLATFORM_VARS and not v.startswith(PLATFORM_PREFIXES)}


def candidate_template_paths(filenames: Iterable[str]) -> list[str]:
    """Repo root plus the folders above each touched file (monorepos keep one per app, e.g. apps/web/)."""
    dirs = {""}
    for f in filenames:
        parts = f.split("/")[:-1]
        dirs.update("/".join(parts[:n]) + "/" for n in range(1, min(len(parts), 3) + 1))
    nearest_root = sorted(dirs, key=lambda d: (d.count("/"), d))[:MAX_TEMPLATE_DIRS]
    return [d + name for d in nearest_root for name in ENV_TEMPLATE_NAMES]


def parse_env_template(text: str) -> set[str]:
    return set(ENV_KEY_RE.findall(text or ""))


async def fetch_vercel_env_keys(token: str, project_id: str) -> set[str] | None:
    """Keys configured for the Vercel production target, or None if Vercel can't be reached."""
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(f"https://api.vercel.com/v9/projects/{project_id}/env",
                                    headers={"Authorization": f"Bearer {token}"})
        if resp.status_code != 200:
            logger.warning("Vercel env fetch failed: HTTP %s", resp.status_code)
            return None
        return {e["key"] for e in resp.json().get("envs", [])
                if "production" in (e.get("target") or ["production"])}
    except httpx.HTTPError as exc:
        logger.warning("Vercel env fetch failed: %s", exc)
        return None


class EnvVarValidator(BaseCheck):
    """New env var references must exist in the source of truth.

    Source of truth, in order: the Vercel project's production env (if connected),
    otherwise the repo's .env.example at the PR head.
    """
    id = "env_var"

    @property
    def name(self) -> str:
        return "Env Var Validator"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        referenced = referenced_env_vars(pr_data.get("files", []))
        if not referenced:
            return self.result("safe", "No new environment variable references.")

        known, source = None, None
        if pr_data.get("vercel_access_token") and pr_data.get("vercel_project_id"):
            known = await fetch_vercel_env_keys(pr_data["vercel_access_token"], pr_data["vercel_project_id"])
            source = "Vercel production environment"

        repo = pr_data.get("repo")
        if known is None and repo is not None:
            templates = []
            paths = candidate_template_paths(f["filename"] for f in pr_data.get("files", [])
                                             if f["filename"].endswith(CODE_EXT))
            for path, text in zip(paths, await asyncio.gather(*(repo.get_file(p) for p in paths))):
                if text is not None:
                    templates.append(path)
                    known = (known or set()) | parse_env_template(text)
            source = ", ".join(templates) if templates else None

        if known is None:
            return self.result(
                "caution",
                f"PR references {len(referenced)} env var(s) but no source of truth is configured.",
                "Commit a .env.example or connect Vercel in Verto settings.",
                referenced=sorted(referenced))

        missing = sorted(referenced - known)
        if missing:
            return self.result(
                "danger",
                f"{len(missing)} env var(s) used in code are missing from {source}: {', '.join(missing)}.",
                f"Add {', '.join(missing)} to {source} before deploying.",
                missing_vars=missing, referenced=sorted(referenced), source=source)
        return self.result("safe", f"All {len(referenced)} referenced env var(s) exist in {source}.",
                           referenced=sorted(referenced), source=source)
