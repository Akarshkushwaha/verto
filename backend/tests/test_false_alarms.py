"""Harmless changes must not be held, and real problems must not slip through."""
import pytest

from checks.db_migration_check import DBMigrationCheck
from checks.env_var_validator import EnvVarValidator
from checks.performance_check import find_n_plus_one
from checks.rollback_plan_verifier import RollbackPlanVerifier
from services.github_service import _touches_key
from tests.conftest import FakeRepo, make_patch


def pr(name, *lines, status="added"):
    return {"files": [{"filename": name, "status": status, "patch": make_patch(1, ["+" + l for l in lines])}]}


ALEMBIC = ["def upgrade() -> None:", "    op.add_column('t', c)", "", "def downgrade() -> None:", "    op.drop_column('t', 'c')"]
KNEX = ["exports.up = async (k) => {", "  await k.schema.createTable('a', t);", "};",
        "exports.down = async (k) => {", "  await k.schema.dropTable('a');", "};"]
DBMATE = ["-- migrate:up", "CREATE TABLE a (id int);", "-- migrate:down", "DROP TABLE a;"]


@pytest.mark.parametrize("change,migration,rollback", [
    (pr("alembic/versions/1.py", *ALEMBIC), "caution", "safe"),
    (pr("alembic/versions/1.py", "def upgrade():", "    op.drop_table('t')", *ALEMBIC[3:]), "danger", "safe"),
    (pr("alembic/versions/1.py", *ALEMBIC[3:], "def upgrade():", "    op.drop_table('t')"), "danger", "safe"),
    (pr("migrations/1.js", *KNEX), "caution", "safe"),
    (pr("migrations/1.js", *KNEX[3:], "exports.up = async (k) => {", "  await k.schema.dropTable('b');", "};"), "danger", "safe"),
    (pr("migrations/1.sql", *DBMATE), "caution", "safe"),
    (pr("migrations/1.down.sql", "DROP TABLE a;"), "caution", "safe"),
    (pr("migrations/1.sql", "-- DROP TABLE a;", "SELECT 1;"), "caution", "caution"),
    (pr("app/migrations/0002_x.py", "class Migration(migrations.Migration):", "    migrations.AddField()"), "caution", "safe"),
    (pr("app/migrations/0002_x.py", "class Migration(migrations.Migration):", "    migrations.RemoveField()"), "danger", "safe"),
    (pr("app/migrations/0002_x.py", "class Migration(migrations.Migration):", "    migrations.RunPython(go)"), "caution", "caution"),
    (pr("app/migrations/__init__.py"), "safe", "safe"),
    (pr("docs/migration-guide.md", "DROP TABLE a;"), "safe", "safe"),
])
async def test_migrations(change, migration, rollback):
    assert (await DBMigrationCheck().run(change)).status == migration
    assert (await RollbackPlanVerifier().run(change)).status == rollback


async def test_concurrent_index_with_nested_call_is_fine():
    change = pr("alembic/versions/1.py", "def upgrade():",
                "    op.create_index(op.f('ix'), 't', ['c'], postgresql_concurrently=True)")
    assert "no risky" in (await DBMigrationCheck().run(change)).finding


@pytest.mark.parametrize("name,lines,expected", [
    ("a.ts", ["for (const u of await prisma.user.findMany()) {", "  send(u);", "}"], None),
    ("a.ts", ["ids.forEach((id) => log(id));", "const all = await prisma.user.findMany();"], None),
    ("a.ts", ["for (const id of ids) log(id);", "const all = await db.query(sql);"], None),
    ("a.ts", ["for (const id of ids)", "  await db.query(sql, [id]);", "done();"], (1, 2)),
    ("a.ts", ["for (const id of ids) await db.query(sql, [id]);"], (1, 1)),
    ("a.ts", ["ids.forEach(async (id) => { await User.findById(id); });"], (1, 1)),
    ("a.ts", ["await Promise.all(ids.map(async (id) => {", "  return User.findById(id);", "}));", "x();"], (1, 3)),
    ("a.ts", ["for (const id of ids) {", "  // await db.query(sql)", "}"], None),
    ("a.ts", ["for (", "  const id of ids", ") {", "  await db.query(id);", "}", "x();"], (1, 5)),
    ("a.py", ["for url in urls:", "    session.get(url)"], None),
    ("a.py", ["for i in ids:", "    session.get(User, i)"], (1, 2)),
    ("a.py", ["for i in ids:", "    # db.query(User)", "    print(i)"], None),
])
def test_n_plus_one(name, lines, expected):
    found = find_n_plus_one(pr(name, *lines)["files"])
    assert ([(f.start_line, f.end_line) for f in found] or [None])[0] == expected and len(found) <= 1


async def test_env_template_of_a_nested_app_is_found():
    change = pr("apps/web/src/a.ts", "process.env.API_HOST")
    repo = FakeRepo(files={".env.example": "OTHER=1", "apps/web/.env.example": "API_HOST=x"})
    assert (await EnvVarValidator().run({**change, "repo": repo})).status == "safe"


def test_key_history_ignores_neighbouring_and_longer_names():
    assert _touches_key("@@ -1 +1 @@\n-POOL=1\n+POOL=2", "POOL")
    assert not _touches_key("@@ -1 +1 @@\n POOL=1\n+OTHER=2\n+POOL_SIZE=3", "POOL")
