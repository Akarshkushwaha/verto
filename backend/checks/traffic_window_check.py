import datetime
import os
from typing import Any, Dict
from zoneinfo import ZoneInfo

from .base import BaseCheck, CheckResult


class TrafficWindowCheck(BaseCheck):
    """Warns about merging/deploying during risky windows (Friday evening, weekends).

    Uses the team's timezone (DEPLOY_TIMEZONE, default UTC) instead of the server clock,
    because the API server usually runs in UTC regardless of where the team is.
    """
    id = "traffic_window"

    def __init__(self, now: datetime.datetime | None = None):
        self._now = now  # injectable for tests

    @property
    def name(self) -> str:
        return "Deploy Window Check"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        tz = ZoneInfo(pr_data.get("deploy_timezone") or os.environ.get("DEPLOY_TIMEZONE", "UTC"))
        now = self._now.astimezone(tz) if self._now else datetime.datetime.now(tz)
        friday_evening = now.weekday() == 4 and now.hour >= 16
        weekend = now.weekday() >= 5
        if friday_evening or weekend:
            return self.result(
                "caution",
                f"Risky deploy window ({now:%A %H:%M} {tz.key}): fewer people around to respond to incidents.",
                "Merge on a weekday morning unless this is a hotfix.",
                local_time=now.isoformat())
        return self.result("safe", f"Normal deploy window ({now:%A %H:%M} {tz.key}).", local_time=now.isoformat())
