import re
from typing import Dict, Any
from .base import BaseCheck, CheckResult

class DBMigrationCheck(BaseCheck):
    @property
    def name(self) -> str:
        return "Database Migration Classifier"
        
    def __init__(self):
        self.dangerous_patterns = [
            re.compile(r"DROP\s+TABLE", re.IGNORECASE),
            re.compile(r"ALTER\s+TABLE\s+.*\s+DROP\s+COLUMN", re.IGNORECASE),
            re.compile(r"DELETE\s+FROM", re.IGNORECASE),
            re.compile(r"\.drop_table", re.IGNORECASE),
            re.compile(r"\.drop_column", re.IGNORECASE)
        ]
        
    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        filenames = pr_data.get("filenames", [])
        diff = pr_data.get("diff", "")
        
        has_migration = any("migration" in f.lower() or "alembic" in f.lower() or "migrate" in f.lower() for f in filenames)
        
        if not has_migration:
            return CheckResult(
                check_name=self.name,
                status="safe",
                finding="No database migrations detected.",
                recommendation="Proceed with normal deployment."
            )
            
        dangerous_findings = []
        for pattern in self.dangerous_patterns:
            if pattern.search(diff):
                dangerous_findings.append(pattern.pattern)
                
        if dangerous_findings:
            return CheckResult(
                check_name=self.name,
                status="danger",
                finding="Destructive database operations detected (DROP, DELETE).",
                recommendation="Double check if these destructive operations are safe to run.",
                raw_data={"dangerous_patterns_matched": dangerous_findings}
            )
            
        return CheckResult(
            check_name=self.name,
            status="caution",
            finding="Database migration detected.",
            recommendation="Ensure backward compatibility before deploying the API."
        )
