from typing import Dict, Any, List
from .base import BaseCheck, CheckResult
import re

class DBMigrationClassifier(BaseCheck):
    @property
    def name(self) -> str:
        return "DB Migration Classifier"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        diff = pr_data.get("diff", "")
        
        danger_patterns = [
            r"DROP\s+TABLE",
            r"DROP\s+COLUMN",
            r"ALTER\s+TABLE\s+\w+\s+ADD\s+COLUMN\s+\w+\s+NOT\s+NULL(?!\s+DEFAULT)", # NOT NULL without DEFAULT
        ]
        
        caution_patterns = [
            r"CREATE\s+INDEX(?!\s+CONCURRENTLY)", # Index without CONCURRENTLY
            r"ALTER\s+COLUMN\s+\w+\s+TYPE" # Changing column type
        ]
        
        findings = []
        status = "safe"
        
        for pattern in danger_patterns:
            if re.search(pattern, diff, re.IGNORECASE):
                findings.append(f"Found high-risk pattern: {pattern}")
                status = "danger"
                
        if status != "danger":
            for pattern in caution_patterns:
                if re.search(pattern, diff, re.IGNORECASE):
                    findings.append(f"Found cautionary pattern: {pattern}")
                    status = "caution"
                    
        if not findings:
            findings.append("No high-risk database migrations detected in diff.")
                
        recommendation = "No action needed."
        if status == "danger":
            recommendation = "Review migration carefully. Dropping columns/tables or adding NOT NULL without DEFAULT can cause downtime."
        elif status == "caution":
            recommendation = "Ensure indices are created CONCURRENTLY and type changes don't rewrite the whole table."
            
        return CheckResult(
            check_name=self.name,
            status=status,
            finding=" | ".join(findings),
            recommendation=recommendation,
            raw_data={"matched": len(findings) > 0 and status != "safe"}
        )
