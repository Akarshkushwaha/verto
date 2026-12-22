"""GitHub App integration.

Auth model: the app signs a short-lived JWT with its private key, exchanges it for an
installation access token (valid 1h), and uses that token for repo API calls. Tokens are
cached per installation so one PR analysis doesn't mint a dozen tokens.

PyGithub is synchronous; async callers must use `asyncio.to_thread` (see RepoContext).
"""
import asyncio
import datetime
import hashlib
import hmac
import logging
import os
import re
import threading

import httpx
from github import Auth, Github, GithubException, GithubIntegration

logger = logging.getLogger("verto.github")


class GitHubService:
    def __init__(self):
        self.app_id = os.environ.get("GITHUB_APP_ID")
        self.webhook_secret = os.environ.get("GITHUB_WEBHOOK_SECRET", "")
        if not self.webhook_secret:
            raise ValueError("GITHUB_WEBHOOK_SECRET environment variable must be set")

        self.integration = None
        private_key = os.environ.get("GITHUB_PRIVATE_KEY")  # PEM contents (preferred on PaaS)
        if not private_key:
            path = os.environ.get("GITHUB_PRIVATE_KEY_PATH", "github_app_private_key.pem")
            if os.path.exists(path):
                with open(path) as fh:
                    private_key = fh.read()
        if self.app_id and private_key:
            self.integration = GithubIntegration(auth=Auth.AppAuth(int(self.app_id), private_key.replace("\\n", "\n")))
        else:
            logger.warning("GitHub App credentials missing; GitHub API calls are disabled.")

        self._tokens: dict[int, tuple[str, datetime.datetime]] = {}
        self._lock = threading.Lock()

    # ---- webhook security -------------------------------------------------
    def verify_signature(self, payload_body: bytes, signature_header: str | None) -> bool:
        """HMAC-SHA256 of the raw body with the shared secret; constant-time compare."""
        if not signature_header:
            return False
        expected = "sha256=" + hmac.new(self.webhook_secret.encode(), payload_body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, signature_header)

    # ---- auth -------------------------------------------------------------
    def _installation_token(self, installation_id: int) -> str:
        now = datetime.datetime.now(datetime.timezone.utc)
        with self._lock:
            cached = self._tokens.get(installation_id)
            if cached and cached[1] - now > datetime.timedelta(minutes=5):
                return cached[0]
            token = self.integration.get_access_token(installation_id)
            expires = token.expires_at if token.expires_at.tzinfo else token.expires_at.replace(tzinfo=datetime.timezone.utc)
            self._tokens[installation_id] = (token.token, expires)
            return token.token

    def client(self, installation_id: int) -> Github:
        if not self.integration:
            raise RuntimeError("GitHub App is not configured")
        return Github(auth=Auth.Token(self._installation_token(int(installation_id))))

    def installation_exists(self, installation_id: int) -> bool:
        if not self.integration:
            return False
        try:
            self.integration.get_app_installation(int(installation_id))
            return True
        except GithubException:
            return False

    # ---- reads ------------------------------------------------------------
    def get_pr_details(self, installation_id: int, repo_full_name: str, pr_number: int) -> dict:
        pr = self.client(installation_id).get_repo(repo_full_name).get_pull(pr_number)
        files = [{"filename": f.filename, "status": f.status, "patch": f.patch} for f in pr.get_files()]
        return {
            "files": files,
            "filenames": [f["filename"] for f in files],
            "pr_title": pr.title,
            "branch": pr.head.ref,
            "base_branch": pr.base.ref,
            "head_sha": pr.head.sha,
        }

    def get_file_content(self, installation_id: int, repo_full_name: str, path: str, ref: str) -> str | None:
        try:
            content = self.client(installation_id).get_repo(repo_full_name).get_contents(path, ref=ref)
        except GithubException as exc:
            if exc.status == 404:
                return None
            raise
        if isinstance(content, list):  # path is a directory
            return None
        return content.decoded_content.decode("utf-8", errors="replace")

    def key_history(self, installation_id: int, repo_full_name: str, path: str, key: str,
                    ref: str, limit: int = 10) -> list[dict]:
        """Recent commits on `ref` that changed `key` inside `path` (newest first)."""
        repo = self.client(installation_id).get_repo(repo_full_name)
        out = []
        for commit in repo.get_commits(sha=ref, path=path)[:limit]:
            for f in commit.files:
                if f.filename == path and _touches_key(f.patch, key):
                    c = commit.commit
                    out.append({
                        "sha": commit.sha,
                        "author": commit.author.login if commit.author else c.author.name,
                        "date": c.author.date.date().isoformat(),
                        "message": c.message.splitlines()[0][:120],
                    })
        return out

    # ---- writes -----------------------------------------------------------
    def set_commit_status(self, installation_id: int, repo_full_name: str, commit_sha: str, state: str,
                          description: str, context: str = "Verto Deploy Check") -> None:
        """state: error | failure | pending | success. Description max 140 chars."""
        if not self.integration:
            return
        repo = self.client(installation_id).get_repo(repo_full_name)
        repo.get_commit(commit_sha).create_status(
            state=state, description=description[:140], context=context,
            target_url=os.environ.get("DASHBOARD_URL", "https://verto-phi.vercel.app") + "/dashboard/history")

    def upsert_pr_comment(self, installation_id: int, repo_full_name: str, pr_number: int, body: str) -> None:
        """Edit Verto's previous summary comment instead of adding a new one on every push."""
        if not self.integration:
            return
        marker = "<!-- verto-report -->"
        issue = self.client(installation_id).get_repo(repo_full_name).get_issue(pr_number)
        for comment in issue.get_comments():
            if (comment.body or "").startswith(marker):  # not a person quoting the report
                comment.edit(marker + "\n" + body)
                return
        issue.create_comment(marker + "\n" + body)

    def post_suggestion(self, installation_id: int, repo_full_name: str, pr_number: int, commit_sha: str,
                        path: str, start_line: int, end_line: int, suggestion: str, note: str) -> None:
        """Multi-line review comment with a ```suggestion block replacing lines start..end."""
        if not self.integration:
            return
        repo = self.client(installation_id).get_repo(repo_full_name)
        pr = repo.get_pull(pr_number)
        body = f"**Verto Auto-Fix**: {note}\n\n```suggestion\n{suggestion}\n```"
        kwargs = dict(body=body, commit=repo.get_commit(commit_sha), path=path, line=end_line, side="RIGHT")
        if start_line < end_line:
            kwargs.update(start_line=start_line, start_side="RIGHT")
        try:
            pr.create_review_comment(**kwargs)
        except GithubException as exc:
            # 422 when the range isn't part of the diff; fall back to a plain comment.
            logger.warning("Inline suggestion failed (%s); posting as a regular comment", exc.status)
            pr.create_issue_comment(f"**Verto Auto-Fix** for `{path}` lines {start_line}-{end_line}: {note}\n\n"
                                    f"```\n{suggestion}\n```")


def _touches_key(patch: str | None, key: str) -> bool:
    """True if a commit added or removed a line with the key, not just a line next to it."""
    word = re.compile(rf"^[+-].*\b{re.escape(key)}\b", re.M)
    return bool(patch and word.search(patch))


def verify_user_owns_installation(oauth_code: str, installation_id: str) -> bool:
    """Exchange the GitHub OAuth code from the install redirect for a user token and confirm this user
    controls the installation: it is on their own account, or they are an admin of every repository in it.
    Merely having access is not enough: GitHub lists an installation for anyone who can see one of its
    repositories, and a link shows the results of all of them."""
    client_id, secret = os.environ.get("GITHUB_CLIENT_ID"), os.environ.get("GITHUB_CLIENT_SECRET")
    with httpx.Client(timeout=10) as http:
        token_resp = http.post("https://github.com/login/oauth/access_token",
                               data={"client_id": client_id, "client_secret": secret, "code": oauth_code},
                               headers={"Accept": "application/json"})
        user_token = token_resp.json().get("access_token")
        if not user_token:
            return False
        headers = {"Authorization": f"Bearer {user_token}", "Accept": "application/vnd.github+json"}

        def pages(path: str, key: str):
            for page in range(1, 31):
                resp = http.get(f"https://api.github.com{path}?per_page=100&page={page}", headers=headers)
                if resp.status_code != 200:
                    return
                items = resp.json().get(key, [])
                yield from items
                if len(items) < 100:
                    return

        inst = next((i for i in pages("/user/installations", "installations")
                     if str(i["id"]) == str(installation_id)), None)
        if not inst:
            return False
        me = http.get("https://api.github.com/user", headers=headers)
        if me.status_code == 200 and inst["account"]["id"] == me.json()["id"]:
            return True
        if inst["account"].get("type") == "User":
            return False  # someone else's personal account
        repos = list(pages(f"/user/installations/{int(installation_id)}/repositories", "repositories"))
        return (bool(repos) and all(r.get("permissions", {}).get("admin") for r in repos)
                and len(repos) == _installation_repo_count(installation_id))


def _installation_repo_count(installation_id: str) -> int:
    """How many repositories the installation really has, including ones the user can't see."""
    from pipeline import github_service  # the shared instance; imported late to avoid a cycle
    return github_service.integration.get_app_installation(int(installation_id)).get_repos().totalCount


class RepoContext:
    """Async, read-only view of one repo at the PR head, handed to check engines."""

    def __init__(self, gh: GitHubService, installation_id: int, repo_full_name: str, head_ref: str, base_ref: str):
        self.gh, self.installation_id, self.repo = gh, installation_id, repo_full_name
        self.head_ref, self.base_ref = head_ref, base_ref
        self._files: dict[str, str | None] = {}

    async def get_file(self, path: str) -> str | None:
        if path not in self._files:
            self._files[path] = await asyncio.to_thread(
                self.gh.get_file_content, self.installation_id, self.repo, path, self.head_ref)
        return self._files[path]

    async def key_history(self, path: str, key: str) -> list[dict]:
        return await asyncio.to_thread(
            self.gh.key_history, self.installation_id, self.repo, path, key, self.base_ref)
