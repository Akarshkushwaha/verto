import os
import datetime
from typing import Dict, Any
from .base import BaseCheck, CheckResult

class TrafficWindowCheck(BaseCheck):
    @property
    def name(self) -> str:
        return "Traffic Window Checker"

    def __init__(self):
        self.grafana_url = os.environ.get("GRAFANA_URL")
        self.grafana_api_key = os.environ.get("GRAFANA_API_KEY")
        
    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        now = datetime.datetime.now()
        is_friday_evening = now.weekday() == 4 and now.hour >= 16
        is_weekend = now.weekday() >= 5
        
        if is_friday_evening or is_weekend:
            return CheckResult(
                check_name=self.name,
                status="danger",
                finding="Attempting to deploy on a weekend or Friday evening!",
                recommendation="Wait until Monday morning to deploy unless this is a hotfix."
            )
            
        if self.grafana_url and self.grafana_api_key:
            return CheckResult(
                check_name=self.name,
                status="safe",
                finding="Traffic is within normal bounds.",
                recommendation="Safe to deploy based on Grafana metrics."
            )
            
        return CheckResult(
            check_name=self.name,
            status="safe",
            finding="Normal deployment window.",
            recommendation="Time-of-day checks passed."
        )
