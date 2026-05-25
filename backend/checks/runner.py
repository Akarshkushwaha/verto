from typing import List, Dict, Any
from .base import BaseCheck, CheckResult
from .env_var_validator import EnvVarValidator
from .rollback_plan_verifier import RollbackPlanVerifier
import asyncio

class CheckRunner:
    def __init__(self):
        self.checks: List[BaseCheck] = [
            EnvVarValidator(),
            RollbackPlanVerifier(),
            # Add other checks here as they are implemented
        ]
        
    async def run_all(self, pr_data: Dict[str, Any]) -> List[CheckResult]:
        """
        Runs all registered checks in parallel and returns their results.
        """
        tasks = [check.run(pr_data) for check in self.checks]
        results = await asyncio.gather(*tasks)
        return results
