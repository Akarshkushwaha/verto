"""Config Archaeology: "why is this value what it is, and what broke last time it changed?"

For every config key the PR changes, the engine combines three real signals:
  1. Git provenance - previous commits to the same file that touched the key (GitHub API).
  2. Incident memory - incidents the team recorded against the key (Postgres, POST /api/incidents).
  3. Safe operating bounds - min/max recorded with an incident; a new value outside them is a breach.

The danger score is a deterministic, explainable formula (see `score_key`), not an LLM guess.
"""
import asyncio
import datetime
import re
from dataclasses import dataclass, field
from typing import Any, Dict, Optional

from db import SessionLocal
from models import Incident, account_installations

from .base import BaseCheck, CheckResult
from .diff_utils import added_lines, removed_lines

CONFIG_FILE_RE = re.compile(
    r"(^|/)\.env(\.[\w-]+)?$|\.(ini|cfg|conf|toml|ya?ml|properties)$|(^|/)config/|(^|/)settings\.py$", re.I)
KEY_VALUE_RE = re.compile(r"^\s*(?:export\s+)?([A-Z][A-Z0-9_]{2,})\s*[=:]\s*(.*?)\s*$")

SEVERITY_WEIGHT = {"P0": 45, "P1": 35, "P2": 20, "P3": 10}
HALF_LIFE_DAYS = 180       # an incident's weight halves every 6 months
BASE_SCORE = 10            # any change to config carries a little risk
REMOVED_KEY_SCORE = 20     # deleting a key breaks code that still reads it
CHURN_THRESHOLD, CHURN_SCORE = 3, 10   # keys that keep being changed are unstable
BREACH_SCORE = 85
DANGER_AT, CAUTION_AT = 70, 40
MAX_KEYS = 10              # bound GitHub API usage per PR
SECRET_KEY_RE = re.compile(r"SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL|API_KEY|_KEY$|DSN|DATABASE_URL", re.I)


def display_value(key: str, value: Optional[str]) -> Optional[str]:
    """Values are stored in check results and sent to the LLM: never let a secret through.
    Only short numeric/boolean-ish values of non-secret keys are shown verbatim."""
    if value is None:
        return None
    if SECRET_KEY_RE.search(key) or len(value) > 40 or not re.fullmatch(r"[\w.\-:/ ]*", value):
        return "<redacted>"
    return value


@dataclass
class ConfigChange:
    filename: str
    key: str
    old: Optional[str]
    new: Optional[str]

    @property
    def kind(self) -> str:
        if self.old is None:
            return "added"
        return "removed" if self.new is None else "modified"


@dataclass
class KeyAudit:
    change: ConfigChange
    score: int
    level: str
    reasons: list[str] = field(default_factory=list)
    provenance: list[str] = field(default_factory=list)
    safe_range: Optional[str] = None


def _clean(value: str) -> str:
    return value.split(" #")[0].strip().strip("'\"")


def extract_config_changes(files: list[dict]) -> list[ConfigChange]:
    changes = []
    for f in files:
        if not CONFIG_FILE_RE.search(f["filename"]):
            continue
        new_vals = {}
        for line in added_lines(f.get("patch")):
            m = KEY_VALUE_RE.match(line.text)
            if m:
                new_vals[m.group(1)] = _clean(m.group(2))
        old_vals = {}
        for text in removed_lines(f.get("patch")):
            m = KEY_VALUE_RE.match(text)
            if m:
                old_vals[m.group(1)] = _clean(m.group(2))
        for key in sorted(set(new_vals) | set(old_vals)):
            old, new = old_vals.get(key), new_vals.get(key)
            if old != new:
                changes.append(ConfigChange(f["filename"], key, old, new))
    return changes


def _to_float(value: Optional[str]) -> Optional[float]:
    try:
        return float(value) if value is not None else None
    except ValueError:
        return None


def score_key(change: ConfigChange, incidents: list[dict], history: list[dict],
              now: Optional[datetime.datetime] = None) -> KeyAudit:
    now = now or datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    score, reasons = float(BASE_SCORE), []

    if change.kind == "removed":
        score += REMOVED_KEY_SCORE
        reasons.append(f"`{change.key}` is removed; any code still reading it will get an empty value.")

    for inc in incidents:
        age_days = max((now - inc["created_at"]).days, 0)
        weight = SEVERITY_WEIGHT.get(inc["severity"], 10) * 0.5 ** (age_days / HALF_LIFE_DAYS)
        score += weight
        reasons.append(f"Linked to a {inc['severity']} incident {age_days}d ago: {inc.get('notes') or 'no notes'}")

    if len(history) >= CHURN_THRESHOLD:
        score += CHURN_SCORE
        reasons.append(f"Changed {len(history)} times recently; frequently-tuned values are fragile.")

    safe_range = None
    bounded = next((i for i in incidents if i.get("safe_min") is not None or i.get("safe_max") is not None), None)
    if bounded:
        lo, hi = bounded.get("safe_min"), bounded.get("safe_max")
        safe_range = f"{lo if lo is not None else '-inf'} <= value <= {hi if hi is not None else 'inf'}"
        new_val = _to_float(change.new)
        if new_val is not None and ((lo is not None and new_val < lo) or (hi is not None and new_val > hi)):
            score = max(score, BREACH_SCORE)
            reasons.insert(0, f"New value {display_value(change.key, change.new)} is outside the safe range ({safe_range}) recorded after an incident.")

    final = min(100, round(score))
    level = "danger" if final >= DANGER_AT else "caution" if final >= CAUTION_AT else "safe"
    provenance = [f"{h['sha'][:7]} by @{h['author']} on {h['date']}: {h['message']}" for h in history[:3]]
    return KeyAudit(change, final, level, reasons, provenance, safe_range)


def _load_incidents(installation_id: str, repo: str, keys: list[str]) -> dict[str, list[dict]]:
    db = SessionLocal()
    try:
        rows = db.query(Incident).filter(
            Incident.installation_id.in_(account_installations(db, installation_id)),
            Incident.config_key.in_(keys),
            (Incident.repo_name.is_(None)) | (Incident.repo_name == repo),
        ).order_by(Incident.created_at.desc()).all()
        out: dict[str, list[dict]] = {k: [] for k in keys}
        for r in rows:
            out[r.config_key].append({"severity": r.severity, "notes": r.notes, "created_at": r.created_at,
                                      "safe_min": r.safe_min, "safe_max": r.safe_max})
        return out
    finally:
        db.close()


class ConfigArchaeologyCheck(BaseCheck):
    id = "config_archaeology"

    @property
    def name(self) -> str:
        return "Config Archaeology"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        changes = extract_config_changes(pr_data.get("files", []))[:MAX_KEYS]
        if not changes:
            return self.result("safe", "No configuration values changed.", keys_checked=0)

        keys = sorted({c.key for c in changes})
        incidents = await asyncio.to_thread(_load_incidents, str(pr_data.get("installation_id")),
                                            pr_data.get("repo_full_name"), keys)

        repo = pr_data.get("repo")
        async def history_for(c: ConfigChange) -> list[dict]:
            if repo is None:
                return []
            try:
                return await repo.key_history(c.filename, c.key)
            except Exception:  # provenance is best-effort; never fail the check on it
                return []

        histories = await asyncio.gather(*(history_for(c) for c in changes))
        audits = [score_key(c, incidents.get(c.key, []), h) for c, h in zip(changes, histories)]
        audits.sort(key=lambda a: a.score, reverse=True)
        worst = audits[0]
        raw = {"audits": [{"key": a.change.key, "file": a.change.filename, "kind": a.change.kind,
                           "old": display_value(a.change.key, a.change.old),
                           "new": display_value(a.change.key, a.change.new), "score": a.score, "level": a.level,
                           "reasons": a.reasons, "provenance": a.provenance, "safe_range": a.safe_range}
                          for a in audits]}

        if worst.level == "safe":
            return self.result("safe", f"Audited {len(audits)} config change(s); no incident history or bound breaches.",
                               "", **raw)
        why = worst.reasons[0] if worst.reasons else "Elevated risk."
        prov = f" Last change: {worst.provenance[0]}." if worst.provenance else ""
        return self.result(
            worst.level,
            f"`{worst.change.key}` danger score {worst.score}/100. {why}",
            f"Review the incident history for `{worst.change.key}` before merging.{prov}",
            **raw)
