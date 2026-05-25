from typing import Dict, Any
from .base import BaseCheck, CheckResult

class InfraDiffCheck(BaseCheck):
    @property
    def name(self) -> str:
        return "Infrastructure Diff Scanner"
        
    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        filenames = pr_data.get("filenames", [])
        
        infra_files = [f for f in filenames if f.endswith(".tf") or "cdk" in f.lower() or "cloudformation" in f.lower()]
        
        if not infra_files:
            return CheckResult(
                check_name=self.name,
                status="safe",
                finding="No infrastructure changes detected.",
                recommendation="No infrastructure review required."
            )
            
        return CheckResult(
            check_name=self.name,
            status="caution",
            finding=f"Infrastructure changes detected in {len(infra_files)} files.",
            recommendation="Ensure a terraform/cdk plan was reviewed by DevOps.",
            raw_data={"infra_files": infra_files}
        )
