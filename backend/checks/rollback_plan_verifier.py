from typing import Dict, Any
from .base import BaseCheck, CheckResult
import re

class RollbackPlanVerifier(BaseCheck):
    @property
    def name(self) -> str:
        return "Rollback Plan Verifier"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        # Mock implementation for week 1
        # Checks if PR contains DB migrations and if a down() or rollback equivalent exists
        
        diff_text = pr_data.get("diff", "")
        filenames = pr_data.get("filenames", [])
        
        has_migrations = any("migration" in f.lower() for f in filenames)
        
        if has_migrations:
            # Check for down migration
            # Simplistic check
            has_down_migration = "def down()" in diff_text or "DROP" in diff_text or "DOWN" in diff_text
            
            if not has_down_migration:
                return CheckResult(
                    check_name=self.name,
                    status="caution",
                    finding="Migration detected but no explicit rollback (down) function found.",
                    recommendation="Ensure the schema change can be safely rolled back or write a down() migration.",
                    raw_data={"has_migrations": True, "has_down_migration": False}
                )
            
            return CheckResult(
                check_name=self.name,
                status="safe",
                finding="Rollback path detected for database migration.",
                recommendation="No action needed.",
                raw_data={"has_migrations": True, "has_down_migration": True}
            )
            
        return CheckResult(
            check_name=self.name,
            status="safe",
            finding="No DB migrations detected. Standard code rollback should be safe.",
            recommendation="No action needed.",
            raw_data={"has_migrations": False}
        )
