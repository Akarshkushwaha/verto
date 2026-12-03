import asyncio
import logging
from typing import Any, Dict, Iterable, List

from .base import BaseCheck, CheckResult
from .config_archaeology_check import ConfigArchaeologyCheck
from .custom_rule_scanner import CustomRuleScanner
from .db_migration_check import DBMigrationCheck
from .env_var_validator import EnvVarValidator
from .infra_diff_check import InfraDiffCheck
from .performance_check import PerformanceCheck
from .rollback_plan_verifier import RollbackPlanVerifier
from .traffic_window_check import TrafficWindowCheck

logger = logging.getLogger("verto.checks")

CHECK_TIMEOUT_SECONDS = 30


class CheckRunner:
    def __init__(self, checks: Iterable[BaseCheck] | None = None):
        self.checks: List[BaseCheck] = list(checks) if checks is not None else [
            EnvVarValidator(),
            DBMigrationCheck(),
            RollbackPlanVerifier(),
            PerformanceCheck(),
            ConfigArchaeologyCheck(),
            CustomRuleScanner(),
            InfraDiffCheck(),
            TrafficWindowCheck(),
        ]

    @property
    def check_ids(self) -> list[dict]:
        return [{"id": c.id, "name": c.name} for c in self.checks]

    async def _run_one(self, check: BaseCheck, pr_data: Dict[str, Any]) -> CheckResult:
        # Fault isolation: one slow or crashing engine must not take down the whole run.
        try:
            return await asyncio.wait_for(check.run(pr_data), timeout=CHECK_TIMEOUT_SECONDS)
        except asyncio.TimeoutError:
            logger.warning("Check %s timed out", check.id)
            return check.result("caution", f"Check timed out after {CHECK_TIMEOUT_SECONDS}s.",
                                "Re-run the check or review this area manually.", error="timeout")
        except Exception as exc:  # noqa: BLE001 - we really do want to contain every failure
            logger.exception("Check %s crashed", check.id)
            return check.result("caution", "Check could not complete due to an internal error.",
                                "Review this area manually.", error=type(exc).__name__)

    async def run_all(self, pr_data: Dict[str, Any], disabled: Iterable[str] = ()) -> List[CheckResult]:
        """Run every enabled check concurrently (they are I/O bound: GitHub, Vercel, DB)."""
        disabled = set(disabled or ())
        active = [c for c in self.checks if c.id not in disabled]
        return list(await asyncio.gather(*(self._run_one(c, pr_data) for c in active)))
