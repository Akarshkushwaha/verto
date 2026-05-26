from typing import Dict, Any, List
from .base import BaseCheck, CheckResult
import re

class EnvVarValidator(BaseCheck):
    @property
    def name(self) -> str:
        return "Env Var Validator"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        # In a real implementation, this would:
        # 1. Fetch the PR diff using GitHub API
        # 2. Extract referenced env vars (e.g., using regex for process.env.X or os.getenv('X'))
        # 3. Fetch production env vars from the configured source (Railway, AWS, etc.)
        
        # Mock implementation for week 1
        diff_text = pr_data.get("diff", "")
        # Very simple naive extraction for testing
        found_vars = set(re.findall(r'process\.env\.([A-Z0-9_]+)', diff_text))
        found_vars.update(re.findall(r'os\.getenv\([\'"]([A-Z0-9_]+)[\'"]\)', diff_text))
        
        # Mock production vars
        prod_vars = ["DATABASE_URL", "API_KEY", "NODE_ENV", "NEXT_PUBLIC_API_URL"]
        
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
