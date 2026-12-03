import datetime

import pytest

from checks.config_archaeology_check import ConfigArchaeologyCheck, extract_config_changes, score_key
from checks.custom_rule_scanner import evaluate_rules
from checks.db_migration_check import DBMigrationCheck
from checks.diff_utils import added_lines, new_side_lines
from checks.env_var_validator import EnvVarValidator, referenced_env_vars
from checks.performance_check import find_n_plus_one
from checks.rollback_plan_verifier import RollbackPlanVerifier
from checks.runner import CheckRunner
from checks.base import BaseCheck
from checks.traffic_window_check import TrafficWindowCheck
from db import SessionLocal
from models import Incident
from scoring import verdict
from tests.conftest import FakeRepo, make_patch



# ---------------------------------------------------------------- diff parsing
def test_diff_line_numbers_follow_new_file():
    patch = make_patch(10, [" a", "-b", "+c", "+d", " e"])
    lines = new_side_lines(patch)
    assert [(l.new_lineno, l.text, l.added) for l in lines] == [
        (10, "a", False), (11, "c", True), (12, "d", True), (13, "e", False)]
    assert [l.text for l in added_lines(patch)] == ["c", "d"]


# ---------------------------------------------------------------- N+1
async def test_detects_python_n_plus_one_with_exact_range():
    patch = make_patch(20, [
        " def list_checks(db):",
        "+    checks = db.query(DeployCheck).all()",
        "+    for check in checks:",
        "+        results = db.query(CheckResult).filter(CheckResult.deploy_check_id == check.id).all()",
        "+        print(len(results))",
        "     return checks",
    ])
    findings = find_n_plus_one([{"filename": "api.py", "patch": patch}])
    assert len(findings) == 1
    f = findings[0]
    assert (f.start_line, f.end_line, f.query_line) == (22, 24, 23)


async def test_ignores_python_loop_without_queries():
    patch = make_patch(1, ["+for x in items:", "+    total += x.price"])
    assert find_n_plus_one([{"filename": "a.py", "patch": patch}]) == []


async def test_detects_prisma_query_in_js_loop():
    patch = make_patch(5, [
        "+for (const user of users) {",
        "+  const posts = await prisma.post.findMany({ where: { userId: user.id } });",
        "+}",
    ])
    findings = find_n_plus_one([{"filename": "users.ts", "patch": patch}])
    assert [(f.start_line, f.end_line) for f in findings] == [(5, 7)]


async def test_query_before_loop_is_not_n_plus_one():
    patch = make_patch(1, [
        "+users = session.query(User).options(selectinload(User.posts)).all()",
        "+for u in users:",
        "+    print(u.posts)",
    ])
    assert find_n_plus_one([{"filename": "a.py", "patch": patch}]) == []


# ---------------------------------------------------------------- migrations & rollback
async def test_drop_column_is_danger():
    patch = make_patch(1, ["+def upgrade():", "+    op.drop_column('users', 'email')"])
    res = await DBMigrationCheck().run({"files": [{"filename": "alembic/versions/x.py", "patch": patch}]})
    assert res.status == "danger"


async def test_non_concurrent_index_is_caution():
    patch = make_patch(1, ["+CREATE INDEX idx_users_email ON users(email);"])
    res = await DBMigrationCheck().run({"files": [{"filename": "migrations/001.sql", "patch": patch}]})
    assert res.status == "caution"


async def test_removed_drop_statement_is_not_flagged():
    patch = make_patch(1, ["-DROP TABLE users;", "+SELECT 1;"])
    res = await DBMigrationCheck().run({"files": [{"filename": "migrations/001.sql", "patch": patch}]})
    assert res.status == "caution"  # migration present, but nothing destructive added


async def test_rollback_requires_real_downgrade():
    empty_down = make_patch(1, ["+def upgrade():", "+    op.add_column('t', c)", "+def downgrade():", "+    pass"])
    real_down = make_patch(1, ["+def upgrade():", "+    op.add_column('t', c)", "+def downgrade():",
                               "+    op.drop_column('t', 'c')"])
    check = RollbackPlanVerifier()
    bad = await check.run({"files": [{"filename": "alembic/versions/1.py", "status": "added", "patch": empty_down}]})
    good = await check.run({"files": [{"filename": "alembic/versions/1.py", "status": "added", "patch": real_down}]})
    assert (bad.status, good.status) == ("caution", "safe")


# ---------------------------------------------------------------- env vars
async def test_env_vars_checked_against_env_example():
    patch = make_patch(1, ['+key = os.getenv("STRIPE_KEY")', '+url = os.environ["DATABASE_URL"]',
                           "+env = process.env.NODE_ENV"])
    files = [{"filename": "backend/app.py", "patch": patch}]
    assert referenced_env_vars(files) == {"STRIPE_KEY", "DATABASE_URL"}  # NODE_ENV is platform-provided
    repo = FakeRepo(files={"backend/.env.example": "DATABASE_URL=postgres://\n"})
    res = await EnvVarValidator().run({"files": files, "filenames": ["backend/app.py"], "repo": repo})
    assert res.status == "danger" and res.raw_data["missing_vars"] == ["STRIPE_KEY"]


async def test_env_vars_without_source_of_truth_is_caution():
    files = [{"filename": "a.py", "patch": make_patch(1, ['+os.getenv("X_KEY")'])}]
    res = await EnvVarValidator().run({"files": files, "filenames": ["a.py"], "repo": FakeRepo()})
    assert res.status == "caution"


# ---------------------------------------------------------------- config archaeology
def test_extracts_modified_config_values():
    patch = make_patch(1, ["-DB_POOL_SIZE=10", "+DB_POOL_SIZE=25", " LOG_LEVEL=info"])
    changes = extract_config_changes([{"filename": ".env.production", "patch": patch}])
    assert [(c.key, c.old, c.new, c.kind) for c in changes] == [("DB_POOL_SIZE", "10", "25", "modified")]


def test_score_breach_of_safe_range_is_danger():
    change = extract_config_changes([{"filename": ".env", "patch": make_patch(1, ["-POOL=10", "+POOL=25"])}])[0]
    now = datetime.datetime(2026, 12, 1)
    incident = {"severity": "P1", "notes": "OOM", "created_at": now - datetime.timedelta(days=30),
                "safe_min": 5, "safe_max": 15}
    audit = score_key(change, [incident], [], now=now)
    assert audit.level == "danger" and audit.score >= 85


def test_old_incidents_decay():
    change = extract_config_changes([{"filename": ".env", "patch": make_patch(1, ["+TIMEOUT_MS=100"])}])[0]
    now = datetime.datetime(2026, 12, 1)
    fresh = score_key(change, [{"severity": "P1", "created_at": now}], [], now=now).score
    stale = score_key(change, [{"severity": "P1", "created_at": now - datetime.timedelta(days=720)}], [], now=now).score
    assert fresh > stale


async def test_config_archaeology_uses_recorded_incidents():
    db = SessionLocal()
    db.add(Incident(installation_id="1", config_key="DB_POOL_SIZE", severity="P0", notes="DB OOM",
                    safe_min=5, safe_max=15))
    db.commit()
    db.close()
    patch = make_patch(1, ["-DB_POOL_SIZE=10", "+DB_POOL_SIZE=40"])
    history = {"DB_POOL_SIZE": [{"sha": "abcdef1234", "author": "dev", "date": "2026-01-01",
                                 "message": "lower pool size after OOM"}]}
    res = await ConfigArchaeologyCheck().run({
        "files": [{"filename": ".env", "patch": patch}], "installation_id": "1",
        "repo_full_name": "o/r", "repo": FakeRepo(history=history)})
    assert res.status == "danger"
    assert "abcdef1" in res.recommendation


# ---------------------------------------------------------------- custom rules
def test_custom_rules_match_and_survive_bad_patterns():
    rules = [("No AWS keys", r"AKIA[0-9A-Z]{16}", "danger"), ("Broken", r"(", "caution")]
    matched, errors = evaluate_rules(rules, "key = 'AKIAABCDEFGHIJKLMNOP'")
    assert matched == [("No AWS keys", "danger")] and len(errors) == 1


# ---------------------------------------------------------------- window, runner, verdict
async def test_weekend_window_uses_team_timezone():
    saturday = datetime.datetime(2026, 12, 5, 10, tzinfo=datetime.timezone.utc)
    res = await TrafficWindowCheck(now=saturday).run({"deploy_timezone": "Asia/Bangkok"})
    assert res.status == "caution"


async def test_runner_isolates_crashing_check():
    class Boom(BaseCheck):
        id = "boom"
        name = "Boom"

        async def run(self, pr_data):
            raise RuntimeError("kaboom")

    results = await CheckRunner([Boom(), TrafficWindowCheck()]).run_all({})
    assert results[0].status == "caution" and results[0].raw_data["error"] == "RuntimeError"
    assert len(results) == 2


async def test_runner_skips_disabled_checks():
    results = await CheckRunner().run_all({"files": [], "filenames": []},
                                          disabled=["traffic_window", "custom_rules"])
    names = {r.check_name for r in results}
    assert "Deploy Window Check" not in names and len(results) == 6


def test_verdict_is_deterministic():
    assert verdict(["safe", "safe"]) == {"status": "SAFE", "confidence_score": 100, "dangers": 0, "cautions": 0}
    assert verdict(["safe", "caution"])["status"] == "CAUTION"
    v = verdict(["danger", "safe"])
    assert v["status"] == "DANGER" and v["confidence_score"] <= 40


def test_secret_config_values_are_redacted():
    from checks.config_archaeology_check import display_value
    assert display_value("STRIPE_SECRET_KEY", "sk_live_abc") == "<redacted>"
    assert display_value("DATABASE_URL", "postgres://u:p@h/db") == "<redacted>"
    assert display_value("DB_POOL_SIZE", "25") == "25"
