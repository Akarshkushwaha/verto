from abc import ABC, abstractmethod
from typing import Any, Dict, Literal

from pydantic import BaseModel, Field

Status = Literal["safe", "caution", "danger"]


class CheckResult(BaseModel):
    check_name: str
    status: Status
    finding: str
    recommendation: str = ""
    raw_data: Dict[str, Any] = Field(default_factory=dict)


class BaseCheck(ABC):
    """A check engine. Subclasses get the PR context and return one CheckResult.

    pr_data keys: files [{filename, status, patch}], filenames, diff (added lines only),
    repo_full_name, installation_id, branch, base_branch, head_sha, plus integration settings.
    """

    #: stable identifier used to enable/disable the check from the dashboard
    id: str = ""

    @property
    @abstractmethod
    def name(self) -> str: ...

    @abstractmethod
    async def run(self, pr_data: Dict[str, Any]) -> CheckResult: ...

    def result(self, status: Status, finding: str, recommendation: str = "", **raw: Any) -> CheckResult:
        return CheckResult(check_name=self.name, status=status, finding=finding,
                           recommendation=recommendation, raw_data=raw)
