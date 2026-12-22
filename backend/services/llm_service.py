"""LLM calls for the pull request summary and the auto-fix suggestions.

By default Verto uses its own shared Groq key. A user can save a key for any provider in
PROVIDERS instead. All but Anthropic speak the OpenAI chat completions API, so two clients cover them.

The LLM is used only where language is the point: writing the human summary and
proposing a code fix. The pass/fail verdict and confidence score are computed
deterministically in scoring.py, so a model hiccup can never flip a verdict.
"""
import json
import logging
import os
from typing import Any, Dict, List

import anthropic
import openai
from anthropic import AsyncAnthropic
from openai import AsyncOpenAI

logger = logging.getLogger("verto.llm")

DEFAULT_MODEL = "openai/gpt-oss-120b"

# Base URLs are fixed here and never taken from the user: we call them from our server (SSRF).
PROVIDERS: Dict[str, Dict[str, str]] = {
    "groq": {"name": "Groq", "base_url": "https://api.groq.com/openai/v1",
             "default_model": DEFAULT_MODEL, "keys_url": "https://console.groq.com/keys"},
    "gemini": {"name": "Google Gemini", "base_url": "https://generativelanguage.googleapis.com/v1beta/openai/",
               "default_model": "gemini-4-hydrogen", "keys_url": "https://aistudio.google.com/apikey"},
    "openai": {"name": "OpenAI", "base_url": "https://api.openai.com/v1",
               "default_model": "gpt-6.1-terra", "keys_url": "https://platform.openai.com/api-keys"},
    "xai": {"name": "xAI Grok", "base_url": "https://api.x.ai/v1",
            "default_model": "grok-4.7", "keys_url": "https://console.x.ai"},
    "openrouter": {"name": "OpenRouter", "base_url": "https://openrouter.ai/api/v1",
                   "default_model": "openai/gpt-6.1-terra", "keys_url": "https://openrouter.ai/keys"},
    "anthropic": {"name": "Anthropic Claude", "base_url": "https://api.anthropic.com",
                  "default_model": "claude-opus-5-6", "keys_url": "https://platform.claude.com/settings/keys"},
}


class LLMKeyError(Exception):
    """A key or model that doesn't work. The message is safe to show to the user."""


def _parse_json(content: str | None) -> dict:
    """Some models wrap JSON in a code fence or a sentence even in JSON mode."""
    content = content or ""
    data = json.loads(content[content.find("{"):content.rfind("}") + 1])
    if not isinstance(data, dict):
        raise ValueError("Expected a JSON object")
    return data


class LLMService:
    def __init__(self, api_key: str | None, provider: str = "groq", model: str | None = None, own_key: bool = False):
        self.api_key = api_key
        self.provider = PROVIDERS[provider]
        self.model = model or self.provider["default_model"]
        self.own_key = own_key

    @classmethod
    def shared(cls) -> "LLMService":
        return cls(os.environ.get("GROQ_API_KEY"), "groq", os.environ.get("GROQ_MODEL"))

    async def _ask(self, system: str, prompt: str, timeout: float = 30, max_retries: int = 2,
                   fields: tuple[str, ...] = ("summary",)) -> dict:
        """Ask for a JSON object. `fields` are its keys, all strings."""
        if self.provider is PROVIDERS["anthropic"]:
            return await self._ask_anthropic(system, prompt, timeout * 2, max_retries, fields)
        # OpenAI's reasoning models reject `temperature`; OpenRouter drops it where unsupported.
        extra = {} if self.provider is PROVIDERS["openai"] else {"temperature": 0.1}
        async with AsyncOpenAI(api_key=self.api_key, base_url=self.provider["base_url"],
                               timeout=timeout, max_retries=max_retries) as client:
            resp = await client.chat.completions.create(
                model=self.model, response_format={"type": "json_object"}, **extra,
                messages=[{"role": "system", "content": system}, {"role": "user", "content": prompt}])
        return _parse_json(resp.choices[0].message.content)

    async def _ask_anthropic(self, system: str, prompt: str, timeout: float, max_retries: int,
                             fields: tuple[str, ...]) -> dict:
        schema = {"type": "object", "properties": {f: {"type": "string"} for f in fields},
                  "required": list(fields), "additionalProperties": False}
        async with AsyncAnthropic(api_key=self.api_key, base_url=self.provider["base_url"],
                                  timeout=timeout, max_retries=max_retries) as client:
            resp = await client.messages.create(
                model=self.model, max_tokens=16000, system=system,  # max_tokens also covers the model's thinking
                messages=[{"role": "user", "content": prompt}],
                output_config={"format": {"type": "json_schema", "schema": schema}})
        if resp.stop_reason != "end_turn":  # refused, cut off or didn't match the schema
            raise ValueError(f"No usable answer: {resp.stop_reason}")
        return _parse_json(next((b.text for b in reversed(resp.content) if b.type == "text"), None))

    def _log_failure(self, what: str, exc: Exception) -> None:
        # Provider error messages can quote part of the key, so log only the type and status.
        logger.warning("LLM %s failed (%s, own_key=%s): %s %s", what, self.provider["name"], self.own_key,
                       type(exc).__name__, getattr(exc, "status_code", ""))

    async def verify(self) -> None:
        """One tiny real request, so a wrong key or model is caught when it is saved."""
        name = self.provider["name"]
        try:
            await self._ask("You output only valid JSON.", 'Reply with this JSON: {"ok": "yes"}', 20, 0, ("ok",))
        except (openai.AuthenticationError, openai.PermissionDeniedError,
                anthropic.AuthenticationError, anthropic.PermissionDeniedError) as exc:
            raise LLMKeyError(f"{name} didn't accept this key. Check that you copied all of it.") from exc
        except (openai.NotFoundError, anthropic.NotFoundError) as exc:
            raise LLMKeyError(f"{name} has no model called {self.model} for this key.") from exc
        except (openai.RateLimitError, anthropic.RateLimitError) as exc:
            raise LLMKeyError(f"This {name} key has no quota left right now. Check its limits or billing.") from exc
        except (openai.BadRequestError, anthropic.BadRequestError) as exc:  # Gemini and xAI answer 400 for a bad key
            raise LLMKeyError(f"{name} rejected the request. Check the key, the model name and that the account has credit.") from exc
        except (openai.APIError, anthropic.APIError) as exc:
            if getattr(exc, "status_code", None) == 402:
                raise LLMKeyError(f"This {name} account has no credit left. Check its billing.") from exc
            self._log_failure("key check", exc)
            raise LLMKeyError(f"{name} didn't answer properly. Try again in a minute.") from exc
        except (ValueError, IndexError, TypeError) as exc:
            raise LLMKeyError(f"{self.model} didn't return JSON, which Verto needs. Try another model.") from exc

    async def summarize(self, check_results: List[Dict[str, Any]], pr_info: Dict[str, Any], verdict: Dict[str, Any]) -> str | None:
        if not self.api_key:
            return None
        prompt = (
            "You review deployment safety reports. Write a 2-4 sentence summary for the PR author: "
            "what is risky, why, and the single most important action. Do not change the verdict.\n\n"
            f"PR: {json.dumps(pr_info)}\nVerdict: {json.dumps(verdict)}\n"
            f"Check results: {json.dumps(check_results)[:12000]}\n\n"
            'Reply as JSON: {"summary": "..."}'
        )
        try:
            summary = (await self._ask("You output only valid JSON.", prompt)).get("summary")
            return summary.strip() or None if isinstance(summary, str) else None
        except Exception as exc:  # noqa: BLE001 - summary is optional
            self._log_failure("summary", exc)
            return None

    async def fix_snippet(self, snippet: str, context: str, issue: str, language: str) -> str | None:
        """Rewrite exactly `snippet` (the lines a suggestion will replace). Returns None on failure."""
        if not self.api_key:
            return None
        prompt = (
            f"Issue: {issue}\n\nSurrounding file context (read-only):\n```{language}\n{context}\n```\n\n"
            f"Rewrite ONLY these lines to fix the issue:\n```{language}\n{snippet}\n```\n\n"
            "Rules: keep the same indentation and behaviour, keep variable names the rest of the file uses, "
            "do not add imports outside this block. "
            'Reply as JSON: {"code": "<replacement lines>", "explanation": "<one sentence>"}'
        )
        try:
            data = await self._ask("You are a senior engineer. Output only valid JSON.", prompt,
                                   fields=("code", "explanation"))
            code = (data.get("code") or "").rstrip()
            if not code or code.strip() == snippet.strip():
                return None
            return code
        except Exception as exc:  # noqa: BLE001
            self._log_failure("fix", exc)
            return None
