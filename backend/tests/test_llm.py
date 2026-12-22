import asyncio
import json

import anthropic
import httpx
import httpx2
import openai
import pytest

import main
import pipeline
from db import SessionLocal
from models import UserInstallation
from services import llm_service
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


def anthropic_replies(monkeypatch, status, body):
    """Run the real Anthropic client against a fake server and record what was sent."""
    sent = []

    def handler(request):
        sent.append(request)
        return httpx2.Response(status, json=body)

    real = anthropic.AsyncAnthropic
    monkeypatch.setattr(llm_service, "AsyncAnthropic", lambda **k: real(
        **k, http_client=anthropic.DefaultAsyncHttpxClient(transport=httpx2.MockTransport(handler))))
    return sent


def answer(text, stop="end_turn"):
    return {"id": "m", "type": "message", "role": "assistant", "model": "x", "stop_reason": stop, "stop_sequence": None,
            "usage": {"input_tokens": 1, "output_tokens": 1},
            "content": [{"type": "thinking", "thinking": "", "signature": "s"}, {"type": "text", "text": text}]}


def test_anthropic_summary_and_fix(monkeypatch):
    llm = LLMService(KEY, "anthropic", own_key=True)
    sent = anthropic_replies(monkeypatch, 200, answer('{"summary": "All good."}'))
    assert asyncio.run(llm.summarize([], {}, {})) == "All good."
    body = json.loads(sent[0].content)
    assert str(sent[0].url) == "https://api.anthropic.com/v1/messages" and sent[0].headers["authorization"] == f"Bearer {KEY}"
    assert body["model"] == "claude-opus-5-6" and "temperature" not in body
    assert body["output_config"]["format"]["schema"]["required"] == ["summary"]
    sent = anthropic_replies(monkeypatch, 200, answer('{"code": "  y = 2", "explanation": "e"}'))
    assert asyncio.run(llm.fix_snippet("  y = 1", "", "", "python")) == "  y = 2"
    assert json.loads(sent[0].content)["output_config"]["format"]["schema"]["required"] == ["code", "explanation"]


@pytest.mark.parametrize("stop", ["refusal", "max_tokens", "schema_enforcement_failed"])
def test_anthropic_unfinished_answers_are_not_used(monkeypatch, stop):
    anthropic_replies(monkeypatch, 200, answer('{"summary": "half"}', stop))
    assert asyncio.run(LLMService(KEY, "anthropic", own_key=True).summarize([], {}, {})) is None


@pytest.mark.parametrize("code,text", [(401, "didn't accept"), (403, "didn't accept"), (404, "no model"), (429, "quota"),
                                       (400, "credit"), (402, "no credit left"), (529, "Try again")])
def test_anthropic_errors_become_safe_messages(monkeypatch, caplog, code, text):
    anthropic_replies(monkeypatch, code, {"type": "error", "error": {"type": "x", "message": f"bad {KEY}"}})
    with pytest.raises(LLMKeyError, match=text) as err:
        asyncio.run(LLMService(KEY, "anthropic", own_key=True).verify())
    assert KEY not in str(err.value) and KEY not in caplog.text


def test_parse_json_tolerates_fences():
    assert _parse_json('Sure:\n```json\n{"a": "b"}\n```') == {"a": "b"}
    with pytest.raises(ValueError):
        _parse_json("no json")
