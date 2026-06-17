from typing import Dict, Any
from .base import BaseCheck, CheckResult
import re

class PerformanceCheck(BaseCheck):
    @property
    def name(self) -> str:
        return "Performance Check"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        diff = pr_data.get("diff", "")
        filenames = pr_data.get("filenames", [])
        
        # We also need to extract the filename where this happens so we can auto-fix it.
        affected_file = None
        line_number = 1
        
        # Let's search the diff patches for each file
        for filename in filenames:
            # This is a bit simplified, but if it's a Python/JS file, we check for loops
            if filename.endswith(".py") or filename.endswith(".js") or filename.endswith(".ts"):
                if "for " in diff and ("query" in diff or "prisma" in diff):
                    # Flag this as a potential N+1
                    affected_file = filename
                    # Try to extract the first line number from the diff chunk (@@ -a,b +c,d @@)
                    line_match = re.search(r'@@ -\d+,\d+ \+(\d+),\d+ @@', diff)
                    if line_match:
                        line_number = int(line_match.group(1))
                    break
        
        if affected_file:
            return CheckResult(
                check_name="Performance & N+1 Queries",
                status="danger",
                finding=f"Detected a potential N+1 query loop in `{affected_file}`. Database queries inside loops degrade performance exponentially.",
                recommendation="Use eager loading (e.g., `joinedload` in SQLAlchemy or `.include()` in Prisma) to fetch all required records in a single query before the loop.",
                raw_data={"affected_file": affected_file, "line_number": line_number, "auto_fixable": True}
            )
            
        return CheckResult(
            check_name="Performance & N+1 Queries",
            status="safe",
            finding="No obvious N+1 query loops detected.",
            recommendation="",
            raw_data={"auto_fixable": False}
        )
