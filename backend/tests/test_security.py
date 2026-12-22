"""Login and data isolation, using real signed tokens instead of a stubbed user."""
import time

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

import auth
import main
import pipeline
from db import SessionLocal
from models import CheckResult, CustomRule, DeployCheck, Incident, UserInstallation
from services import github_service as gh

KEY, OTHER_KEY = (rsa.generate_private_key(public_exponent=65537, key_size=2048) for _ in range(2))
SITE = "https://verto.example"


@pytest.fixture
def api(monkeypatch):
    pem = KEY.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo)
    monkeypatch.setenv("CLERK_PEM_PUBLIC_KEY", pem.decode())
    monkeypatch.delenv("CLERK_AUTHORIZED_PARTIES", raising=False)
    monkeypatch.setenv("CORS_ORIGINS", SITE)
    main.limiter.enabled = False
    return TestClient(main.app)


def token(sub="alice", key=KEY, alg="RS256", **claims):
    claims = {"sub": sub, "azp": SITE, "exp": time.time() + 60, **claims}
    return {"Authorization": "Bearer " + jwt.encode({k: v for k, v in claims.items() if v is not None}, key, algorithm=alg)}


def seed():
    """Alice and Bob each have one installation with one of everything."""
    db, ids = SessionLocal(), {}
    for user, inst in (("alice", "1"), ("bob", "2")):
        run = DeployCheck(installation_id=inst, repo_name=f"{user}/secret", pr_number=1, commit_sha=user, status="success")
        run.results = [CheckResult(check_name="c", status="safe", details={"finding": f"{user}-finding"})]
        rule = CustomRule(installation_id=inst, name=f"{user}-rule", regex_pattern="x", failure_level="danger")
        inc = Incident(installation_id=inst, config_key="POOL", severity="P1", notes=f"{user}-notes")
        db.add_all([UserInstallation(clerk_user_id=user, github_installation_id=inst, llm_provider="groq", llm_model="m",
                                     llm_api_key=f"{user}-key", vercel_access_token=f"{user}-token",
                                     slack_webhook_url=f"https://hooks.slack.com/{user}"), run, rule, inc])
        db.commit()
        ids[user] = (run.id, rule.id, inc.id)
    db.close()
    return ids


def test_every_api_route_needs_a_login(api):
    tested = 0
    for path, methods in api.get("/openapi.json").json()["paths"].items():
        if path.startswith("/api/"):
            for method in methods:
                url = path.replace("{rule_id}", "1").replace("{incident_id}", "1").replace("{check_id}", "1")
                assert api.request(method, url, json={}).status_code == 401, (method, path)
                tested += 1
    assert tested >= 15


@pytest.mark.parametrize("headers", [
    token(key=OTHER_KEY), token(exp=time.time() - 60), token(azp="https://evil.example"), token(sub=None),
    token(key="a" * 32, alg="HS256"), token(key=None, alg="none"), {"Authorization": "Bearer junk"},
], ids=["other key", "expired", "other site", "no user", "HS256", "alg none", "junk"])
def test_forged_and_stale_tokens_are_refused(api, headers):
    assert api.get("/api/checks", headers=token()).status_code == 200
    assert api.get("/api/checks", headers=headers).status_code == 401


def test_one_user_never_sees_or_changes_another_users_data(api):
    ids = seed()
    alice, (run, rule, inc) = token("alice"), ids["bob"]
    for path in ("/api/checks", "/api/rules", "/api/incidents", "/api/integrations", "/api/stats"):
        r = api.get(path, headers=alice)
        assert r.status_code == 200 and "bob" not in r.text, path
        assert "alice-key" not in r.text and "alice-token" not in r.text  # not even your own secrets come back
    assert api.get("/api/stats", headers=alice).json()["total_checks"] == 1
    assert api.get(f"/api/checks/{run}", headers=alice).status_code == 404
    assert api.delete(f"/api/rules/{rule}", headers=alice).status_code == 404
    assert api.delete(f"/api/incidents/{inc}", headers=alice).status_code == 404
    api.delete("/api/llm", headers=alice)
    api.post("/api/integrations", json={"slack_webhook_url": ""}, headers=alice)
    api.put("/api/check-config", json={"disabled_checks": ["traffic_window"]}, headers=alice)
    db = SessionLocal()
    bob = db.query(UserInstallation).filter_by(clerk_user_id="bob").one()
    assert (bob.llm_api_key, bob.slack_webhook_url, bob.disabled_checks) == ("bob-key", "https://hooks.slack.com/bob", None)
    assert db.query(CustomRule).count() == 2 and db.query(Incident).count() == 2
    db.close()


def test_a_new_user_sees_nothing(api):
    seed()
    for path in ("/api/checks", "/api/rules", "/api/incidents"):
        assert api.get(path, headers=token("carol")).json() == []
    assert api.get("/api/integrations", headers=token("carol")).json()["has_installation"] is False


def test_results_never_go_to_the_server_owners_slack_or_discord(monkeypatch):
    monkeypatch.setenv("SLACK_WEBHOOK_URL", "https://hooks.slack.com/owner")
    monkeypatch.setenv("DISCORD_WEBHOOK_URL", "https://discord.com/api/webhooks/owner")
    s = pipeline._load_installation_settings("999")
    assert s["slack_webhook_url"] is None and s["discord_webhook_url"] is None


def test_linking_fails_closed_without_github_oauth(api, monkeypatch):
    monkeypatch.delenv("GITHUB_CLIENT_ID", raising=False)
    monkeypatch.setattr(main, "DATABASE_URL", "postgresql://x")
    monkeypatch.setattr(main.github_service, "installation_exists", lambda i: True)
    assert api.post("/api/link-installation", json={"installation_id": "5"}, headers=token()).status_code == 503


ADMIN, WRITE = {"permissions": {"admin": True}}, {"permissions": {"admin": False, "push": True}}


@pytest.mark.parametrize("account,repos,real_count,allowed", [
    ({"id": 7, "type": "User"}, [], 0, True),                     # your own account
    ({"id": 8, "type": "User"}, [WRITE], 1, False),               # collaborator on someone else's repo
    ({"id": 9, "type": "Organization"}, [ADMIN] * 2, 2, True),    # admin of everything
    ({"id": 9, "type": "Organization"}, [ADMIN] * 2, 3, False),   # one more repo you can't see
    ({"id": 9, "type": "Organization"}, [ADMIN, WRITE], 2, False),
    ({"id": 9, "type": "Organization"}, [], 0, False),
    ({"id": 9, "type": "Organization"}, [ADMIN] * 150, 150, True),  # more than one page
    (None, [], 0, False),                                         # no access at all
])
def test_only_someone_who_controls_an_installation_can_link_it(monkeypatch, account, repos, real_count, allowed):
    class Resp:
        status_code = 200

        def __init__(self, data):
            self.data = data

        def json(self):
            return self.data

    class FakeHttp:
        def __init__(self, **_):
            pass

        __enter__ = lambda self: self  # noqa: E731
        __exit__ = lambda self, *a: None  # noqa: E731

        def post(self, *a, **k):
            return Resp({"access_token": "t"})

        def get(self, url, headers):
            path, _, query = url.removeprefix("https://api.github.com").partition("?")
            page = int(query.rpartition("=")[2] or 1)
            if path == "/user":
                return Resp({"id": 7})
            if path == "/user/installations":
                return Resp({"installations": [{"id": 5, "account": account}] if account else []})
            assert path == "/user/installations/5/repositories"
            return Resp({"repositories": repos[(page - 1) * 100:page * 100]})

    monkeypatch.setattr(gh.httpx, "Client", FakeHttp)
    monkeypatch.setattr(gh, "_installation_repo_count", lambda i: real_count)
    assert gh.verify_user_owns_installation("code", "5") is allowed
