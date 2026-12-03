import os
import sys

# Configure the app for tests before anything imports it.
os.environ["DATABASE_URL"] = "sqlite:///./test_verto.db"
os.environ["GITHUB_WEBHOOK_SECRET"] = "test-secret"
os.environ.setdefault("CLERK_JWKS_URL", "https://example.invalid/jwks")
os.environ.pop("GROQ_API_KEY", None)
os.environ.pop("GITHUB_CLIENT_ID", None)
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest  # noqa: E402

from db import SessionLocal, engine  # noqa: E402
from models import Base  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield
    SessionLocal().close()


def pytest_sessionfinish(session, exitstatus):
    engine.dispose()
    if os.path.exists("test_verto.db"):
        os.remove("test_verto.db")


def make_patch(start: int, lines: list[str]) -> str:
    """Build a GitHub-style patch. Prefix lines with '+', '-' or ' '."""
    new_count = sum(1 for l in lines if not l.startswith("-"))
    old_count = sum(1 for l in lines if not l.startswith("+"))
    return f"@@ -{start},{old_count} +{start},{new_count} @@\n" + "\n".join(lines)


class FakeRepo:
    def __init__(self, files=None, history=None):
        self.files = files or {}
        self.history = history or {}

    async def get_file(self, path):
        return self.files.get(path)

    async def key_history(self, path, key):
        return self.history.get(key, [])
