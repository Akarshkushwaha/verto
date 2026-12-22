import asyncio
import logging
from typing import Any, Dict

import regex  # third-party `regex` module: supports a timeout, unlike stdlib `re`

from db import SessionLocal
from models import CustomRule, account_installations

from .base import BaseCheck, CheckResult

logger = logging.getLogger("verto.checks.custom")

# User-supplied patterns run on our server. A pattern like (a+)+$ can backtrack
# exponentially (ReDoS), so every match is time-boxed.
REGEX_TIMEOUT_SECONDS = 0.5


def _load_rules(installation_id: str) -> list[tuple[str, str, str]]:
    db = SessionLocal()
    try:
        rows = db.query(CustomRule).filter(CustomRule.is_active.is_(True),
                                           CustomRule.installation_id.in_(account_installations(db, installation_id))).all()
        return [(r.name, r.regex_pattern, r.failure_level) for r in rows]
    finally:
        db.close()


def evaluate_rules(rules: list[tuple[str, str, str]], text: str) -> tuple[list[tuple[str, str]], list[str]]:
    matched, errors = [], []
    for name, pattern, level in rules:
        try:
            if regex.search(pattern, text, flags=regex.MULTILINE, timeout=REGEX_TIMEOUT_SECONDS):
                matched.append((name, level))
        except TimeoutError:
            errors.append(f"{name}: timed out (pattern too expensive)")
        except regex.error as exc:
            errors.append(f"{name}: invalid pattern ({exc})")
    return matched, errors


class CustomRuleScanner(BaseCheck):
    """Runs the team's own regex rules against the lines added by the PR."""
    id = "custom_rules"

    @property
    def name(self) -> str:
        return "Custom Rule Scanner"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        installation_id = pr_data.get("installation_id")
        added = pr_data.get("diff", "")
        if not installation_id or not added:
            return self.result("safe", "No custom rules to evaluate.")

        # SQLAlchemy and regex are blocking; keep them off the event loop.
        rules = await asyncio.to_thread(_load_rules, str(installation_id))
        if not rules:
            return self.result("safe", "No active custom rules configured.",
                               "Add rules in Verto settings.", rules_checked=0)

        matched, errors = await asyncio.to_thread(evaluate_rules, rules, added)
        if matched:
            status = "danger" if any(level == "danger" for _, level in matched) else "caution"
            names = ", ".join(f"{n} ({lvl})" for n, lvl in matched)
            return self.result(status, f"{len(matched)} custom rule violation(s): {names}.",
                               "Fix the flagged lines or adjust the rule in Verto settings.",
                               matched_rules=[n for n, _ in matched], rules_checked=len(rules), errors=errors)
        return self.result("safe", f"Passed all {len(rules)} custom rule(s).", rules_checked=len(rules), errors=errors)
