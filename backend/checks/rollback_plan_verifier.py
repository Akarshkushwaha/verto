import re
from typing import Any, Dict

from .base import BaseCheck, CheckResult
from .db_migration_check import MIGRATION_PATH_RE

# A "down" path that actually does something (not just `pass`).
DOWN_DEFINITION_RE = re.compile(
    r"def\s+downgrade\s*\(|def\s+down\s*\(|exports\.down\s*=|async\s+down\s*\(|public\s+function\s+down\s*\(|--\s*\+migrate\s+Down",
    re.I,
)
EMPTY_PY_DOWN_RE = re.compile(r"def\s+(downgrade|down)\s*\([^)]*\)[^:]*:\s*(\"\"\".*?\"\"\"\s*)?pass\b", re.S)


class RollbackPlanVerifier(BaseCheck):
    """Every new migration must ship with a working rollback (down) path."""
    id = "rollback"

    @property
    def name(self) -> str:
        return "Rollback Plan Verifier"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        migrations = [f for f in pr_data.get("files", [])
                      if f.get("status") == "added" and MIGRATION_PATH_RE.search(f["filename"])]
        if not migrations:
            return self.result("safe", "No new migrations; a normal code rollback is enough.")

        filenames = {f["filename"] for f in pr_data.get("files", [])}
        missing = []
        for f in migrations:
            name = f["filename"]
            # Tools like golang-migrate / dbmate use paired *.up.sql / *.down.sql files.
            if name.endswith(".up.sql") and name.replace(".up.sql", ".down.sql") in filenames:
                continue
            body = "\n".join(line[1:] for line in (f.get("patch") or "").splitlines() if line.startswith("+"))
            if not DOWN_DEFINITION_RE.search(body) or EMPTY_PY_DOWN_RE.search(body):
                missing.append(name)

        if missing:
            return self.result(
                "caution",
                f"{len(missing)} migration(s) have no working rollback: {', '.join(missing[:3])}.",
                "Implement downgrade()/down so the release can be reverted without manual SQL.",
                missing_rollback=missing)
        return self.result("safe", f"All {len(migrations)} new migration(s) define a rollback path.")
