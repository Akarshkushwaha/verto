import asyncio

import httpx
import openai
import pytest

import main
import pipeline
from db import SessionLocal
from models import UserInstallation
from services.llm_service import LLMKeyError, LLMService, _parse_json
from tests.test_api import client, link  # noqa: F401

KEY = "sk-user-secret-key"


@pytest.fixture(autouse=True)
def encryption(monkeypatch):
    monkeypatch.setenv("VERTO_ENCRYPTION_KEY", "Zm9vYmFyYmF6cXV4Zm9vYmFyYmF6cXV4Zm9vYmFyYmE=")


@pytest.fixture
def verified(monkeypatch):
    seen = []

    async def verify(self):
        seen.append((self.provider["name"], self.api_key, self.model))
    monkeypatch.setattr(LLMService, "verify", verify)
    return seen


def test_key_is_encrypted_used_and_never_returned(client, verified):  # noqa: F811
    link()
    r = client.put("/api/llm", json={"provider": "gemini", "api_key": f" {KEY} "})
    assert r.status_code == 200 and KEY not in r.text
    got = client.get("/api/integrations")
    assert got.json()["llm"]["provider"] == "gemini" and KEY not in got.text
    db = SessionLocal()
    stored = db.query(UserInstallation).first().llm_api_key
    db.close()
    assert stored.startswith("enc:") and KEY not in stored
    llm = pipeline._load_installation_settings("111")["llm"]
    assert llm.api_key == KEY and llm.own_key and llm.provider["name"] == "Google Gemini"


def test_model_can_change_without_the_key_but_provider_cannot(client, verified):  # noqa: F811
    link()
    client.put("/api/llm", json={"provider": "groq", "api_key": KEY})
    assert client.put("/api/llm", json={"provider": "groq", "model": "other"}).json()["model"] == "other"
    assert verified[-1] == ("Groq", KEY, "other")
    assert client.put("/api/llm", json={"provider": "openai"}).status_code == 422


def test_rejected_key_is_not_saved(client, monkeypatch):  # noqa: F811
    async def verify(self):
        raise LLMKeyError("Groq didn't accept this key.")
    monkeypatch.setattr(LLMService, "verify", verify)
    link()
    r = client.put("/api/llm", json={"provider": "groq", "api_key": KEY})
    assert r.status_code == 422 and "accept" in r.json()["detail"]
    assert client.get("/api/integrations").json()["llm"] is None


def test_refuses_to_store_without_encryption(client, verified, monkeypatch):  # noqa: F811
    monkeypatch.delenv("VERTO_ENCRYPTION_KEY")
    link()
    assert client.put("/api/llm", json={"provider": "groq", "api_key": KEY}).status_code == 503


def test_needs_installation_and_known_provider(client, verified):  # noqa: F811
    assert client.put("/api/llm", json={"provider": "groq", "api_key": KEY}).status_code == 400
    assert client.put("/api/llm", json={"provider": "http://evil", "api_key": KEY}).status_code == 422


def test_delete_goes_back_to_shared_key_for_that_user_only(client, verified, monkeypatch):  # noqa: F811
    monkeypatch.setenv("GROQ_API_KEY", "shared")
    link()
    link(user="user_b", inst="222")
    client.put("/api/llm", json={"provider": "xai", "api_key": KEY})
    assert pipeline._load_installation_settings("222")["llm"].api_key == "shared"
    main.app.dependency_overrides[main.get_current_user] = lambda: {"sub": "user_b"}
    client.delete("/api/llm")
    assert pipeline._load_installation_settings("111")["llm"].own_key
    main.app.dependency_overrides[main.get_current_user] = lambda: {"sub": "user_a"}
    client.delete("/api/llm")
    assert pipeline._load_installation_settings("111")["llm"].api_key == "shared"


@pytest.mark.parametrize("cls,code,text", [
    (openai.AuthenticationError, 401, "didn't accept"), (openai.BadRequestError, 400, "Check the key"),
    (openai.NotFoundError, 404, "no model"), (openai.RateLimitError, 429, "quota"),
    (openai.InternalServerError, 500, "Try again")])
def test_provider_errors_become_safe_messages(monkeypatch, caplog, cls, code, text):
    async def ask(self, *a, **k):
        raise cls(f"bad key {KEY}", response=httpx.Response(code, request=httpx.Request("POST", "http://x")), body=None)
    monkeypatch.setattr(LLMService, "_ask", ask)
    llm = LLMService(KEY, "groq", own_key=True)
    with pytest.raises(LLMKeyError, match=text) as err:
        asyncio.run(llm.verify())
    assert asyncio.run(llm.summarize([], {}, {})) is None
    assert KEY not in str(err.value) and KEY not in caplog.text


def test_parse_json_tolerates_fences():
    assert _parse_json('Sure:\n```json\n{"a": "b"}\n```') == {"a": "b"}
    with pytest.raises(ValueError):
        _parse_json("no json")
