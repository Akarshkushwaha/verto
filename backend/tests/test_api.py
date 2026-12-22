import datetime
import hashlib
import hmac
import json

import pytest
from fastapi.testclient import TestClient

import main
from auth import get_current_user
from db import SessionLocal
from models import CustomRule, DeployCheck, CheckResult, UserInstallation


@pytest.fixture
def client():
    main.app.dependency_overrides[get_current_user] = lambda: {"sub": "user_a"}
    main.limiter.enabled = False
    yield TestClient(main.app)
    main.app.dependency_overrides.clear()


def link(user="user_a", inst="111"):
    db = SessionLocal()
    db.add(UserInstallation(clerk_user_id=user, github_installation_id=inst))
    db.commit()
    db.close()


def sign(body: bytes) -> str:
    return "sha256=" + hmac.new(b"test-secret", body, hashlib.sha256).hexdigest()


def test_webhook_rejects_bad_signature(client):
    r = client.post("/webhooks/github", content=b"{}", headers={"X-Hub-Signature-256": "sha256=bad"})
    assert r.status_code == 401


def test_webhook_accepts_signed_pr_event(client, monkeypatch):
    calls = []
    monkeypatch.setattr(main, "process_pull_request", lambda payload: calls.append(payload))
    monkeypatch.setattr(main.github_service, "set_commit_status", lambda *a, **k: None)
    body = json.dumps({"action": "opened", "installation": {"id": 1}, "repository": {"full_name": "o/r"},
                       "pull_request": {"number": 1, "head": {"sha": "abc"}}}).encode()
    r = client.post("/webhooks/github", content=body,
                    headers={"X-Hub-Signature-256": sign(body), "X-GitHub-Event": "pull_request"})
    assert r.status_code == 202 and len(calls) == 1


def test_incidents_require_installation_and_are_tenant_scoped(client):
    payload = {"config_key": "DB_POOL_SIZE", "severity": "P1", "notes": "OOM", "safe_min": 5, "safe_max": 15}
    assert client.post("/api/incidents", json=payload).status_code == 400  # nothing linked yet
    link()
    assert client.post("/api/incidents", json=payload).status_code == 200
    assert len(client.get("/api/incidents").json()) == 1

    main.app.dependency_overrides[get_current_user] = lambda: {"sub": "user_b"}
    assert client.get("/api/incidents").json() == []


def test_incident_validation(client):
    link()
    bad = {"config_key": "lowercase", "severity": "P9"}
    assert client.post("/api/incidents", json=bad).status_code == 422


def test_rules_cannot_be_deleted_by_other_tenant(client):
    link()
    link(user="user_b", inst="222")
    db = SessionLocal()
    rule = CustomRule(installation_id="222", name="x", regex_pattern="x", failure_level="danger")
    db.add(rule)
    db.commit()
    rule_id = rule.id
    db.close()
    assert client.delete(f"/api/rules/{rule_id}").status_code == 404


def test_rule_regex_validated(client):
    link()
    r = client.post("/api/rules", json={"name": "bad", "regex_pattern": "(", "failure_level": "danger"})
    assert r.status_code == 422


def test_checks_and_stats_only_show_own_installations(client):
    link()
    db = SessionLocal()
    mine = DeployCheck(installation_id="111", repo_name="o/r", pr_number=1, commit_sha="a", status="failed")
    mine.results.append(CheckResult(check_name="X", status="danger", details={}))
    db.add_all([mine, DeployCheck(installation_id="999", repo_name="x/y", pr_number=2, commit_sha="b",
                                  status="success")])
    db.commit()
    db.close()
    checks = client.get("/api/checks").json()
    assert [c["repo_name"] for c in checks] == ["o/r"] and checks[0]["results"][0]["status"] == "danger"
    assert client.get("/api/stats").json() == {"total_checks": 1, "safe_count": 0, "danger_count": 1}


def test_check_config_rejects_unknown_ids(client):
    link()
    assert client.put("/api/check-config", json={"disabled_checks": ["nope"]}).status_code == 422
    ok = client.put("/api/check-config", json={"disabled_checks": ["traffic_window"]})
    assert ok.status_code == 200
    assert client.get("/api/integrations").json()["disabled_checks"] == ["traffic_window"]


def test_vercel_token_is_never_returned(client, monkeypatch):
    async def fetch(token, project):
        return set()
    monkeypatch.setattr(main, "fetch_vercel_env_keys", fetch)
    monkeypatch.setenv("VERTO_ENCRYPTION_KEY", "Zm9vYmFyYmF6cXV4Zm9vYmFyYmF6cXV4Zm9vYmFyYmE=")
    link()
    client.post("/api/integrations", json={"vercel_access_token": "secret-token", "vercel_project_id": "prj_1"})
    assert client.get("/api/integrations").json()["vercel_access_token"] == "hidden"
    db = SessionLocal()
    stored = db.query(UserInstallation).first().vercel_access_token
    db.close()
    assert stored.startswith("enc:") and "secret-token" not in stored


def test_times_are_marked_as_utc_and_cut_off_runs_show_as_error(client):
    link()
    db = SessionLocal()
    db.add(DeployCheck(installation_id="111", repo_name="o/r", pr_number=1, commit_sha="a", status="pending",
                       created_at=datetime.datetime(2026, 1, 1)))
    db.commit()
    db.close()
    check = client.get("/api/checks").json()[0]
    assert check["created_at"] == "2026-01-01T00:00:00Z" and check["status"] == "error"


def test_new_installation_gets_the_same_settings_and_relinking_is_harmless(client, monkeypatch):
    monkeypatch.delenv("GITHUB_CLIENT_ID", raising=False)
    monkeypatch.setattr(main.github_service, "installation_exists", lambda i: True)
    link()
    client.put("/api/check-config", json={"disabled_checks": ["traffic_window"]})
    for expected in ("linked", "already_linked"):
        assert client.post("/api/link-installation", json={"installation_id": "222"}).json()["status"] == expected
    db = SessionLocal()
    assert db.query(UserInstallation).filter_by(github_installation_id="222").one().disabled_checks == ["traffic_window"]
    db.close()


def test_connections_can_be_removed_and_bad_vercel_tokens_are_refused(client, monkeypatch):
    async def fetch(token, project):
        return None if token == "bad" else {"A"}
    monkeypatch.setattr(main, "fetch_vercel_env_keys", fetch)
    link()
    assert client.post("/api/integrations", json={"vercel_access_token": "bad", "vercel_project_id": "p"}).status_code == 422
    url = "https://hooks.slack.com/services/x"
    client.post("/api/integrations", json={"slack_webhook_url": url})
    assert client.get("/api/integrations").json()["slack_webhook_url"] == url
    client.post("/api/integrations", json={"slack_webhook_url": ""})
    assert client.get("/api/integrations").json()["slack_webhook_url"] is None
