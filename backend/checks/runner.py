from typing import List, Dict, Any
from .base import BaseCheck, CheckResult
from .env_var_validator import EnvVarValidator
from .rollback_plan_verifier import RollbackPlanVerifier
from .db_migration_check import DBMigrationCheck
from .traffic_window_check import TrafficWindowCheck
from .infra_diff_check import InfraDiffCheck
from .custom_rule_scanner import CustomRuleScanner
from .performance_check import PerformanceCheck
from .config_archaeology_check import ConfigArchaeologyCheck
import asyncio

class CheckRunner:
    def __init__(self):
        self.checks: List[BaseCheck] = [
            EnvVarValidator(),
            RollbackPlanVerifier(),
            DBMigrationCheck(),
            TrafficWindowCheck(),
            InfraDiffCheck(),
            CustomRuleScanner(),
            PerformanceCheck(),
            ConfigArchaeologyCheck()
        ]
        
    async def run_all(self, pr_data: Dict[str, Any]) -> List[CheckResult]:
        """
        Runs all registered checks in parallel and returns their results.
        """
        tasks = [check.run(pr_data) for check in self.checks]
        results = await asyncio.gather(*tasks)
        return results
