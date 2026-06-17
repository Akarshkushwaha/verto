import re
from typing import Dict, Any, List
from .base import BaseCheck, CheckResult
from db import SessionLocal
from models import CustomRule

class CustomRuleScanner(BaseCheck):
    @property
    def name(self) -> str:
        return "Custom Rule Scanner"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        diff_text = pr_data.get("diff", "")
        if not diff_text:
            return CheckResult(
                check_name=self.name,
                status="safe",
                finding="No code diff provided.",
                recommendation="No action needed.",
                raw_data={}
            )

        installation_id = pr_data.get("installation_id") or pr_data.get("installation", {}).get("id")
        if installation_id:
            installation_id = str(installation_id)
            
        # Fetch active custom rules from DB for this installation
        db = SessionLocal()
        try:
            active_rules = []
            if installation_id:
                active_rules = db.query(CustomRule).filter(
                    CustomRule.is_active == True,
                    CustomRule.installation_id == installation_id
                ).all()
            if not active_rules:
                return CheckResult(
                    check_name=self.name,
                    status="safe",
                    finding="No active custom rules configured.",
                    recommendation="Configure custom rules in the settings dashboard.",
                    raw_data={"rules_checked": 0}
                )

            matched_rules = []
            highest_severity = "safe"

            for rule in active_rules:
                try:
                    # Search for the regex pattern in the diff
                    # We look at the added lines in the diff (lines starting with +)
                    added_lines = [line for line in diff_text.splitlines() if line.startswith("+") and not line.startswith("+++")]
                    added_text = "\n".join(added_lines)
                    
                    if re.search(rule.regex_pattern, added_text):
                        matched_rules.append(rule)
                        if rule.failure_level == "danger":
                            highest_severity = "danger"
                        elif rule.failure_level == "caution" and highest_severity != "danger":
                            highest_severity = "caution"
                except Exception as e:
                    print(f"Error evaluating rule {rule.name}: {e}")

            if matched_rules:
                findings = []
                for r in matched_rules:
                    findings.append(f"{r.name} ({r.failure_level})")
                
                return CheckResult(
                    check_name=self.name,
                    status=highest_severity,
                    finding=f"Found {len(matched_rules)} custom rule violations: {', '.join(findings)}.",
                    recommendation="Review the code against your team's custom deployment rules.",
                    raw_data={"matched_rules": [r.name for r in matched_rules], "rules_checked": len(active_rules)}
                )

            return CheckResult(
                check_name=self.name,
                status="safe",
                finding=f"Passed all {len(active_rules)} custom rules.",
                recommendation="No action needed.",
                raw_data={"rules_checked": len(active_rules)}
            )
        finally:
            db.close()
