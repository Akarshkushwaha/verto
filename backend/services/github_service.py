import os
import hmac
import hashlib
from github import Github, GithubIntegration

class GitHubService:
    def __init__(self):
        self.app_id = os.environ.get("GITHUB_APP_ID")
        self.webhook_secret = os.environ.get("GITHUB_WEBHOOK_SECRET", "")
        if not self.webhook_secret:
            raise ValueError("GITHUB_WEBHOOK_SECRET environment variable must be set")
        
        private_key_path = os.environ.get("GITHUB_PRIVATE_KEY_PATH", "github_app_private_key.pem")
        try:
            with open(private_key_path, "r") as f:
                self.private_key = f.read()
            self.integration = GithubIntegration(self.app_id, self.private_key)
        except Exception as e:
            print(f"Warning: Could not load GitHub private key: {e}")
            self.integration = None

    def verify_signature(self, payload_body: bytes, signature_header: str) -> bool:
        if not signature_header:
            return False
            
        hash_object = hmac.new(
            self.webhook_secret.encode('utf-8'),
            msg=payload_body,
            digestmod=hashlib.sha256
        )
        expected_signature = "sha256=" + hash_object.hexdigest()
        
        return hmac.compare_digest(expected_signature, signature_header)
        
    def get_installation_client(self, installation_id: int) -> Github:
        access_token = self.integration.get_access_token(installation_id).token
        return Github(access_token)
        
    def set_commit_status(self, installation_id: int, repo_full_name: str, commit_sha: str, state: str, description: str, context: str = "Verto Deploy Check"):
        """
        state must be: 'error', 'failure', 'pending', or 'success'
        """
        if not self.integration:
            print("GitHub Integration not configured. Skipping status update.")
            return

        client = self.get_installation_client(installation_id)
        repo = client.get_repo(repo_full_name)
        commit = repo.get_commit(commit_sha)
        
        dashboard_url = os.environ.get("DASHBOARD_URL", "https://verto-phi.vercel.app")
        
        commit.create_status(
            state=state,
            description=description,
            context=context,
            target_url=dashboard_url
        )

    def get_pr_details(self, installation_id: int, repo_full_name: str, pr_number: int) -> dict:
        client = self.get_installation_client(installation_id)
        repo = client.get_repo(repo_full_name)
        pr = repo.get_pull(pr_number)
        
        files = pr.get_files()
        filenames = [f.filename for f in files]
        diff_text = "\n".join([f.patch for f in files if f.patch])
        
        return {
            "filenames": filenames,
            "diff": diff_text,
            "pr_title": pr.title,
            "branch": pr.head.ref,
        }

    def post_pr_comment(self, installation_id: int, repo_full_name: str, pr_number: int, body: str):
        if not self.integration:
            return
            
        client = self.get_installation_client(installation_id)
        repo = client.get_repo(repo_full_name)
        pr = repo.get_pull(pr_number)
        
        pr.create_issue_comment(body)

    def get_file_content(self, installation_id: int, repo_full_name: str, path: str, branch: str) -> str:
        client = self.get_installation_client(installation_id)
        repo = client.get_repo(repo_full_name)
        file_content = repo.get_contents(path, ref=branch)
        return file_content.decoded_content.decode('utf-8')

    def post_suggestion_comment(self, installation_id: int, repo_full_name: str, pr_number: int, commit_sha: str, path: str, line_number: int, suggestion_code: str):
        if not self.integration:
            return
            
        client = self.get_installation_client(installation_id)
        repo = client.get_repo(repo_full_name)
        pr = repo.get_pull(pr_number)
        
        body = f"🤖 **Verto Auto-Fixer**\nI noticed an opportunity to optimize this code (e.g., fixing an N+1 query or improving performance). Here is a suggested fix:\n\n```suggestion\n{suggestion_code}\n```"
        
        # In PyGithub, creating a line-specific comment requires the line number in the current file.
        # Note: If `line` is not supported in an older PyGithub version, we can fallback to a general PR comment.
        try:
            pr.create_review_comment(
                body=body,
                commit_id=repo.get_commit(commit_sha),
                path=path,
                line=line_number,
                side="RIGHT"
            )
        except Exception as e:
            print(f"Failed to create inline suggestion, falling back to general comment: {e}")
            pr.create_issue_comment(f"🤖 **Verto Auto-Fixer**\nI found an optimization for `{path}` around line {line_number}:\n```python\n{suggestion_code}\n```\n*(Please apply this fix manually as the inline suggestion failed).*")

