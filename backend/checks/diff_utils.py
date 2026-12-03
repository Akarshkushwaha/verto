"""Helpers for GitHub's per-file unified diff patches.

GitHub returns one patch per file (no ---/+++ headers), made of hunks like:

    @@ -10,7 +10,9 @@ def handler():
     context line
    -removed line
    +added line
"""
import re
from dataclasses import dataclass

HUNK_RE = re.compile(r"^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@")


@dataclass
class DiffLine:
    new_lineno: int   # line number in the new (head) version of the file
    text: str         # content without the +/space prefix
    added: bool       # True if this line was added by the PR, False for unchanged context
    hunk: int         # index of the hunk this line belongs to


def new_side_lines(patch: str | None) -> list[DiffLine]:
    """All lines that exist in the new version of the file and appear in the patch."""
    out: list[DiffLine] = []
    if not patch:
        return out
    lineno, hunk = 0, -1
    for raw in patch.splitlines():
        m = HUNK_RE.match(raw)
        if m:
            lineno, hunk = int(m.group(1)), hunk + 1
            continue
        if hunk < 0 or raw.startswith("\\"):  # "\ No newline at end of file"
            continue
        if raw.startswith("-"):
            continue  # removed lines don't exist in the new file
        added = raw.startswith("+")
        out.append(DiffLine(lineno, raw[1:] if raw[:1] in "+ " else raw, added, hunk))
        lineno += 1
    return out


def added_lines(patch: str | None) -> list[DiffLine]:
    return [line for line in new_side_lines(patch) if line.added]


def removed_lines(patch: str | None) -> list[str]:
    if not patch:
        return []
    return [raw[1:] for raw in patch.splitlines() if raw.startswith("-")]


def added_text(files: list[dict]) -> str:
    """Concatenated added lines across all files (what the PR introduces)."""
    return "\n".join(line.text for f in files for line in added_lines(f.get("patch")))
