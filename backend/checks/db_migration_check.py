import re
from typing import Any, Dict

from .base import BaseCheck, CheckResult
from .diff_utils import added_lines

MIGRATION_PATH_RE = re.compile(r"(migrations?|alembic|migrate|prisma/migrations|db/schema)", re.I)

# (pattern, why it is dangerous) - these lose data or lock tables for a long time
DANGER_PATTERNS = [
    (r"\bDROP\s+TABLE\b", "drops a table (irreversible data loss)"),
    (r"\bDROP\s+COLUMN\b", "drops a column (irreversible data loss; old app version will break)"),
    (r"\bTRUNCATE\b", "truncates a table"),
    (r"\bDELETE\s+FROM\b(?![^;]*\bWHERE\b)", "DELETE without WHERE"),
    (r"\bADD\s+COLUMN\s+\w+\s+[\w()]+\s+NOT\s+NULL\b(?![^;]*\bDEFAULT\b)", "adds NOT NULL column without DEFAULT (fails on non-empty tables)"),
    (r"\bop\.drop_table\(", "drops a table (Alembic)"),
    (r"\bop\.drop_column\(", "drops a column (Alembic)"),
    (r"\bRENAME\s+(COLUMN|TO)\b|\bop\.alter_column\([^)]*new_column_name", "renames a column/table (breaks running app during rollout)"),
]

# Safe-ish but can cause downtime on big tables
CAUTION_PATTERNS = [
    (r"\bCREATE\s+(UNIQUE\s+)?INDEX\b(?!\s+CONCURRENTLY)", "creates an index without CONCURRENTLY (locks writes)"),
    (r"\bALTER\s+COLUMN\s+\w+\s+(SET\s+DATA\s+)?TYPE\b", "changes a column type (may rewrite the table)"),
    (r"\bop\.create_index\((?![^)]*postgresql_concurrently\s*=\s*True)", "creates an index without postgresql_concurrently=True"),
    (r"\bDELETE\s+FROM\b", "deletes rows"),
]


class DBMigrationCheck(BaseCheck):
    """Classifies migration changes as destructive (danger), locking (caution) or safe."""
    id = "db_migration"

    @property
    def name(self) -> str:
        return "Database Migration Classifier"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        files = [f for f in pr_data.get("files", [])
                 if MIGRATION_PATH_RE.search(f["filename"]) or f["filename"].endswith(".sql")]
        if not files:
            return self.result("safe", "No database migrations in this PR.")

        danger, caution = [], []
        for f in files:
            text = "\n".join(line.text for line in added_lines(f.get("patch")))
            for pattern, why in DANGER_PATTERNS:
                if re.search(pattern, text, re.I):
                    danger.append(f"{f['filename']}: {why}")
            for pattern, why in CAUTION_PATTERNS:
                if re.search(pattern, text, re.I):
                    caution.append(f"{f['filename']}: {why}")

        if danger:
            return self.result(
                "danger",
                f"Destructive migration: {'; '.join(danger[:3])}.",
                "Use expand/contract: ship code that stops using the column first, "
                "back up the data, then drop it in a later deploy.",
                danger=danger, caution=caution)
        if caution:
            return self.result(
                "caution",
                f"Migration may lock tables: {'; '.join(caution[:3])}.",
                "Create indexes CONCURRENTLY and run type changes off-peak.",
                caution=caution)
        return self.result("caution", f"{len(files)} migration file(s) changed; no risky operations found.",
                           "Make sure the migration is backward compatible with the currently deployed code.",
                           migration_files=[f["filename"] for f in files])
