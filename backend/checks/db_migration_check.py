import re
from typing import Any, Dict

from .base import BaseCheck, CheckResult
from .diff_utils import DiffLine, new_side_lines

MIGRATION_PATH_RE = re.compile(r"(migrations?|alembic|migrate|prisma/migrations|db/schema)", re.I)
MIGRATION_EXT = (".py", ".sql", ".js", ".ts", ".mjs", ".cjs", ".rb", ".php")
NOT_MIGRATIONS = {"__init__.py", "env.py"}  # Python package marker, Alembic's own config

DOWN_PY_RE = re.compile(r"^(\s*)(async\s+)?def\s+(downgrade|down)\s*\(")
DOWN_JS_RE = re.compile(r"exports\.down\s*=|\bfunction\s+down\s*\(|\basync\s+down\s*\(|\bconst\s+down\s*=", re.I)
DOWN_SQL_RE = re.compile(r"^\s*--\s*(\+migrate|\+goose|migrate:)\s*down", re.I)
UP_SQL_RE = re.compile(r"^\s*--\s*(\+migrate|\+goose|migrate:)\s*up", re.I)
COMMENT_RE = re.compile(r"^\s*(--|#|//)")


def is_migration(path: str) -> bool:
    return (bool(MIGRATION_PATH_RE.search(path)) and path.endswith(MIGRATION_EXT)
            and path.rsplit("/", 1)[-1] not in NOT_MIGRATIONS)


def upgrade_text(path: str, patch: str | None) -> str:
    """Added lines that run on deploy. The rollback half is skipped: a correct `downgrade()` drops
    what `upgrade()` added, and that must not count as a destructive migration."""
    if path.endswith(".down.sql"):
        return ""
    out: list[DiffLine] = []
    hunk, down_indent, js_depth, js_opened, sql_down = -1, None, None, False, False
    for line in new_side_lines(patch):
        text = line.text
        if line.hunk != hunk:
            hunk, down_indent, js_depth = line.hunk, None, None
        if path.endswith(".py"):
            m = DOWN_PY_RE.match(text)
            if m:
                down_indent = len(m.group(1))
                continue
            if down_indent is not None:
                if not text.strip() or len(text) - len(text.lstrip()) > down_indent:
                    continue
                if not text.lstrip().startswith(")"):  # a signature closed on its own line
                    down_indent = None
        elif path.endswith(".sql"):
            if DOWN_SQL_RE.match(text):
                sql_down = True
            elif UP_SQL_RE.match(text):
                sql_down = False
            if sql_down:
                continue
        else:
            if js_depth is None and DOWN_JS_RE.search(text):
                js_depth, js_opened = 0, False
            if js_depth is not None:
                js_depth += text.count("{") - text.count("}")
                js_opened = js_opened or "{" in text
                if js_opened and js_depth <= 0:
                    js_depth = None
                continue
        if line.added and not COMMENT_RE.match(text):
            out.append(line)
    return "\n".join(line.text for line in out)

# (pattern, why it is dangerous) - these lose data or lock tables for a long time
DANGER_PATTERNS = [
    (r"\bDROP\s+TABLE\b", "drops a table (irreversible data loss)"),
    (r"\bDROP\s+COLUMN\b", "drops a column (irreversible data loss; old app version will break)"),
    (r"\bTRUNCATE\b", "truncates a table"),
    (r"\bDELETE\s+FROM\b(?![^;]*\bWHERE\b)", "DELETE without WHERE"),
    (r"\bADD\s+COLUMN\s+\w+\s+[\w()]+\s+NOT\s+NULL\b(?![^;]*\bDEFAULT\b)", "adds NOT NULL column without DEFAULT (fails on non-empty tables)"),
    (r"\bop\.drop_table\(", "drops a table (Alembic)"),
    (r"\bop\.drop_column\(", "drops a column (Alembic)"),
    (r"\bmigrations\.(DeleteModel|RemoveField)\(", "drops a table or column (Django)"),
    (r"\.(dropTable|dropColumns?)(IfExists)?\(", "drops a table or column"),
    (r"\bRENAME\s+(COLUMN|TO)\b|\bop\.alter_column\([^)]*new_column_name", "renames a column/table (breaks running app during rollout)"),
]

# Safe-ish but can cause downtime on big tables
CAUTION_PATTERNS = [
    (r"\bCREATE\s+(UNIQUE\s+)?INDEX\b(?!\s+CONCURRENTLY)", "creates an index without CONCURRENTLY (locks writes)"),
    (r"\bALTER\s+COLUMN\s+\w+\s+(SET\s+DATA\s+)?TYPE\b", "changes a column type (may rewrite the table)"),
    (r"\bop\.create_index\((?!(?:[^()]|\([^()]*\))*postgresql_concurrently\s*=\s*True)", "creates an index without postgresql_concurrently=True"),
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
                 if is_migration(f["filename"]) or f["filename"].endswith(".sql")]
        if not files:
            return self.result("safe", "No database migrations in this PR.")

        danger, caution = [], []
        for f in files:
            text = upgrade_text(f["filename"], f.get("patch"))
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
