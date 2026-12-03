import re
from typing import Any, Dict

from .base import BaseCheck, CheckResult

INFRA_RE = re.compile(
    r"(\.tf$|\.tfvars$|(^|/)cdk|cloudformation|(^|/)k8s/|(^|/)helm/|Dockerfile$|docker-compose.*\.ya?ml$|"
    r"(^|/)\.github/workflows/|(^|/)vercel\.json$|(^|/)render\.ya?ml$|(^|/)serverless\.ya?ml$)",
    re.I,
)


class InfraDiffCheck(BaseCheck):
    """Flags infrastructure-as-code and CI/CD changes so they get an ops review."""
    id = "infra_diff"

    @property
    def name(self) -> str:
        return "Infrastructure Diff Scanner"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        infra = [f for f in pr_data.get("filenames", []) if INFRA_RE.search(f)]
        if not infra:
            return self.result("safe", "No infrastructure or CI/CD changes.")
        return self.result(
            "caution",
            f"Infrastructure changes in {len(infra)} file(s): {', '.join(infra[:5])}.",
            "Attach a terraform/cdk plan or get a review from whoever owns the infrastructure.",
            infra_files=infra)
