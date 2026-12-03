"""LLM calls via Groq (OpenAI-compatible API, very low latency for Llama models).

The LLM is used only where language is the point: writing the human summary and
proposing a code fix. The pass/fail verdict and confidence score are computed
deterministically in scoring.py, so a model hiccup can never flip a verdict.
"""
import json
import logging
import os
from typing import Any, Dict, List

from groq import AsyncGroq

logger = logging.getLogger("verto.llm")

DEFAULT_MODEL = "llama-3.3-70b-versatile"


class GroqService:
    def __init__(self):
        self.model = os.environ.get("GROQ_MODEL", DEFAULT_MODEL)
        self.client = AsyncGroq(timeout=30, max_retries=2) if os.environ.get("GROQ_API_KEY") else None

    async def summarize(self, check_results: List[Dict[str, Any]], pr_info: Dict[str, Any], verdict: Dict[str, Any]) -> str | None:
        if not self.client:
            return None
        prompt = (
            "You review deployment safety reports. Write a 2-4 sentence summary for the PR author: "
            "what is risky, why, and the single most important action. Do not change the verdict.\n\n"
            f"PR: {json.dumps(pr_info)}\nVerdict: {json.dumps(verdict)}\n"
            f"Check results: {json.dumps(check_results)[:12000]}\n\n"
            'Reply as JSON: {"summary": "..."}'
        )
        try:
            resp = await self.client.chat.completions.create(
                model=self.model, temperature=0.1, response_format={"type": "json_object"},
                messages=[{"role": "system", "content": "You output only valid JSON."},
                          {"role": "user", "content": prompt}])
            return json.loads(resp.choices[0].message.content).get("summary")
        except Exception as exc:  # noqa: BLE001 - summary is optional
            logger.warning("LLM summary failed: %s", exc)
            return None

    async def fix_snippet(self, snippet: str, context: str, issue: str, language: str) -> str | None:
        """Rewrite exactly `snippet` (the lines a suggestion will replace). Returns None on failure."""
        if not self.client:
            return None
        prompt = (
            f"Issue: {issue}\n\nSurrounding file context (read-only):\n```{language}\n{context}\n```\n\n"
            f"Rewrite ONLY these lines to fix the issue:\n```{language}\n{snippet}\n```\n\n"
            "Rules: keep the same indentation and behaviour, keep variable names the rest of the file uses, "
            "do not add imports outside this block. "
            'Reply as JSON: {"code": "<replacement lines>", "explanation": "<one sentence>"}'
        )
        try:
            resp = await self.client.chat.completions.create(
                model=self.model, temperature=0, response_format={"type": "json_object"},
                messages=[{"role": "system", "content": "You are a senior engineer. Output only valid JSON."},
                          {"role": "user", "content": prompt}])
            data = json.loads(resp.choices[0].message.content)
            code = (data.get("code") or "").rstrip()
            if not code or code.strip() == snippet.strip():
                return None
            return code
        except Exception as exc:  # noqa: BLE001
            logger.warning("LLM fix failed: %s", exc)
            return None
