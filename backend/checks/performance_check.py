"""N+1 query detector.

Looks at the new-side lines of each hunk, finds loops, works out the loop body
(indentation for Python, brace depth for JS/TS) and flags database calls made
inside the body. Only loops touched by the PR are reported.
"""
import re
from dataclasses import dataclass
from typing import Any, Dict

from .base import BaseCheck, CheckResult
from .diff_utils import DiffLine, new_side_lines

PY_LOOP_RE = re.compile(r"^(\s*)(async\s+)?(for\s+.+\s+in\s+.+|while\s+.+):\s*(#.*)?$")
JS_LOOP_RE = re.compile(r"\b(?:for(?:\s+await)?|while)\s*\(|\.forEach\s*\(|\.map\s*\(\s*async\b")
COMMENT_RE = re.compile(r"^\s*(#|//|\*|/\*)")

PY_DB_CALL_RE = re.compile(
    r"\b(session|db|self\.db|self\.session)\.(query|execute|scalar|scalars)\s*\("
    # session.get(Model, id); not requests' session.get(url)
    r"|\b(session|db)\.get\s*\(\s*(\w+\.)?[A-Z]\w*[a-z]\w*\s*,"
    r"|\.objects\.(get|filter|exclude|all|count|first)\s*\("      # Django ORM
    r"|\.query\.(filter|filter_by|get|all|first)\s*\("              # Flask-SQLAlchemy
    r"|\bcursor\.execute\s*\("
    r"|\bawait\s+\w+\.(fetch|fetchrow|fetchval|execute)\s*\("       # asyncpg
)
JS_DB_CALL_RE = re.compile(
    r"\bprisma\.\w+\.(find\w*|count|aggregate|groupBy)\s*\("
    r"|\b\w+\.(findOne|findById|findUnique|findFirst|findMany|findAll|findByPk)\s*\("
    r"|\b(db|pool|client|knex|connection)\.(query|execute)\s*\("
    r"|\.getRepository\([^)]*\)\.find"
)

PY_EXT = (".py",)
JS_EXT = (".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs")


@dataclass
class N1Finding:
    filename: str
    start_line: int     # first line of the loop (new file numbering)
    end_line: int       # last line of the loop body that is inside the same hunk
    query_line: int
    query_text: str


def _indent(text: str) -> int:
    return len(text) - len(text.lstrip(" \t"))


def _python_findings(filename: str, lines: list[DiffLine]) -> list[N1Finding]:
    out = []
    for i, line in enumerate(lines):
        m = PY_LOOP_RE.match(line.text)
        if not m:
            continue
        loop_indent = _indent(line.text)
        body: list[DiffLine] = []
        for nxt in lines[i + 1:]:
            if nxt.hunk != line.hunk:
                break
            if nxt.text.strip() and _indent(nxt.text) <= loop_indent:
                break
            body.append(nxt)
        while body and not body[-1].text.strip():
            body.pop()
        hit = next((b for b in body if PY_DB_CALL_RE.search(b.text) and not COMMENT_RE.match(b.text)), None)
        if hit and (line.added or any(b.added for b in body)):
            out.append(N1Finding(filename, line.new_lineno, body[-1].new_lineno, hit.new_lineno, hit.text.strip()))
    return out


def _bracket_depth(text: str) -> int:
    return sum(text.count(c) for c in "({[") - sum(text.count(c) for c in ")}]")


def _after_header(text: str, open_paren: int) -> str:
    """The text after the `(...)` that starts at open_paren, or all of it if it closes on a later line."""
    depth = 0
    for i in range(open_paren, len(text)):
        depth += {"(": 1, ")": -1}.get(text[i], 0)
        if depth == 0:
            return text[i + 1:]
    return text[open_paren:]


def _js_findings(filename: str, lines: list[DiffLine]) -> list[N1Finding]:
    out = []
    for i, line in enumerate(lines):
        m = JS_LOOP_RE.search(line.text)
        if not m or COMMENT_RE.match(line.text):
            continue
        # What repeats on the first line: everything after a for/while header, or the callback itself.
        # `for (const u of await prisma.user.findMany())` runs its query once, so the header is skipped.
        keyword = not m.group().startswith(".")
        rest = _after_header(line.text, m.end() - 1) if keyword else line.text[m.start():]
        needs_statement = keyword and not rest.strip()  # `for (...)` with its body on the next line
        depth = _bracket_depth(rest)
        body, found = [line], line if JS_DB_CALL_RE.search(rest) else None
        for cur in lines[i + 1:]:
            if cur.hunk != line.hunk or (depth <= 0 and not needs_statement):
                break
            needs_statement = needs_statement and not cur.text.strip()
            depth += _bracket_depth(cur.text)
            body.append(cur)
            if not found and JS_DB_CALL_RE.search(cur.text) and not COMMENT_RE.match(cur.text):
                found = cur
        if found and any(b.added for b in body):
            out.append(N1Finding(filename, line.new_lineno, body[-1].new_lineno, found.new_lineno, found.text.strip()))
    return out


def find_n_plus_one(files: list[dict]) -> list[N1Finding]:
    findings: list[N1Finding] = []
    for f in files:
        name = f["filename"]
        if name.endswith(PY_EXT):
            findings += _python_findings(name, new_side_lines(f.get("patch")))
        elif name.endswith(JS_EXT):
            findings += _js_findings(name, new_side_lines(f.get("patch")))
    # A nested loop can report the same query twice; keep the innermost loop per query.
    unique: dict[tuple, N1Finding] = {}
    for fd in findings:
        key = (fd.filename, fd.query_line)
        if key not in unique or fd.start_line > unique[key].start_line:
            unique[key] = fd
    return sorted(unique.values(), key=lambda fd: (fd.filename, fd.start_line))


class PerformanceCheck(BaseCheck):
    id = "performance"

    @property
    def name(self) -> str:
        return "Performance & N+1 Queries"

    async def run(self, pr_data: Dict[str, Any]) -> CheckResult:
        findings = find_n_plus_one(pr_data.get("files", []))
        if not findings:
            return self.result("safe", "No database queries inside loops were added.", auto_fixable=False)

        first = findings[0]
        locations = ", ".join(f"`{f.filename}:{f.query_line}`" for f in findings[:3])
        return self.result(
            "danger",
            f"Possible N+1 query: database call inside a loop at {locations}. "
            f"Each iteration makes a separate round trip, so latency grows with the number of rows.",
            "Fetch everything up front: eager loading (SQLAlchemy selectinload/joinedload, "
            "Django select_related/prefetch_related, Prisma include) or one query with WHERE id IN (...).",
            auto_fixable=True,
            # fields used by the auto-fixer to post a multi-line suggestion
            affected_file=first.filename,
            start_line=first.start_line,
            line_number=first.end_line,
            findings=[f.__dict__ for f in findings],
        )
