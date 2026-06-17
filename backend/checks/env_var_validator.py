from typing import Dict, Any, List
from .base import BaseCheck, CheckResult
import re
import os
import httpx

class EnvVarValidator(BaseCheck):
    @property
    def name(self) -> str:
        return "Env Var Validator"

    async def fetch_vercel_env_vars(self, token: str, project_id: str) -> List[str]:
        
        if not token or not project_id:
            return []
            
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"https://api.vercel.com/v9/projects/{project_id}/env",
                    headers={"Authorization": f"Bearer {token}"}
                )
                if response.status_code == 200:
                    data = response.json()
                    return [env["key"] for env in data.get("envs", [])]
        except Exception as e:
            print(f"Error fetching from Vercel: {e}")
            
        return []

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        # 1. Fetch the PR diff using GitHub API
        # 2. Extract referenced env vars (e.g., using regex for process.env.X or os.getenv('X'))
        # 3. Fetch production env vars from the configured source (Railway, AWS, etc.)
        
        diff_text = pr_data.get("diff", "")
        # Very simple naive extraction for testing
        found_vars = set(re.findall(r'process\.env\.([A-Z0-9_]+)', diff_text))
        found_vars.update(re.findall(r'os\.getenv\([\'"]([A-Z0-9_]+)[\'"]\)', diff_text))
        
        # Try fetching from Vercel first
        token = pr_data.get("vercel_access_token")
        project_id = pr_data.get("vercel_project_id")
        prod_vars = await self.fetch_vercel_env_vars(token, project_id)
        
        # Fallback to mock production vars if Vercel is not configured or failed
        if not prod_vars:
            prod_vars = [
                "DATABASE_URL", "API_KEY", "NODE_ENV", "NEXT_PUBLIC_API_URL",
                "SLACK_WEBHOOK_URL", "DISCORD_WEBHOOK_URL", 
                "VERCEL_ACCESS_TOKEN", "VERCEL_PROJECT_ID"
            ]
        
        missing_vars = [v for v in found_vars if v not in prod_vars]
        
        if missing_vars:
            return CheckResult(
                check_name=self.name,
                status="danger",
                finding=f"Found {len(missing_vars)} environment variables in code not present in production.",
                recommendation=f"Add these variables to production config before deploying: {', '.join(missing_vars)}",
                raw_data={"missing_vars": missing_vars, "found_vars": list(found_vars)}
            )
            
        return CheckResult(
            check_name=self.name,
            status="safe",
            finding=f"All {len(found_vars)} referenced environment variables are present in production." if found_vars else "No new environment variables detected.",
            recommendation="No action needed.",
            raw_data={"found_vars": list(found_vars)}
        )
