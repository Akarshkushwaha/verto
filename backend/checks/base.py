from abc import ABC, abstractmethod
from typing import Dict, Any, Literal
from pydantic import BaseModel

class CheckResult(BaseModel):
    check_name: str
    status: Literal["safe", "caution", "danger"]
    finding: str
    recommendation: str
    raw_data: Dict[str, Any] = {}

class BaseCheck(ABC):
    @property
    @abstractmethod
    def name(self) -> str:
        pass

    @abstractmethod
    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        """
        Executes the check given the PR data.
        Returns a CheckResult object.
        """
        pass
