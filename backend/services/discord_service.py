import logging
import os
from typing import Any, Dict, List

import httpx

logger = logging.getLogger("verto.notify")


class DiscordService:
    def __init__(self, webhook_url: str = None):
        self.webhook_url = webhook_url

    async def send_notification(self, pr_info: Dict[str, str], check_results: List[Dict[str, Any]], groq_summary: Dict[str, Any]):
        if not self.webhook_url:
            return

        status_emoji = {
            "SAFE": "🟢",
            "CAUTION": "⚠️",
            "DANGER": "🔴"
        }.get(groq_summary.get("status", "CAUTION"), "⚠️")

        
        header = f"🚦 **VERTO — {pr_info.get('repo_name')} {pr_info.get('version', '')}**\n"
        meta = f"PR #{pr_info.get('pr_number')} · Confidence: **{groq_summary.get('confidence_score')}/100** · {status_emoji} {groq_summary.get('status')}\n"
        divider = "──────────────────────────────────────\n"
        
        checks_text = ""
        for result in check_results:
            emoji = {"safe": "✅", "caution": "⚠️", "danger": "🔴"}.get(result["status"], "ℹ️")
            checks_text += f"{emoji} **{result['check_name']}** — {result['finding']}\n"
            
        action_text = f"\n**{groq_summary.get('summary_text')}**\n"
        report_link = f"[Full report]({os.environ.get('DASHBOARD_URL', 'https://verto-phi.vercel.app')}/dashboard/history)"

        content = f"{header}{meta}{divider}{checks_text}{action_text}"
        room = 2000 - len(report_link)  # Discord's limit; always keep the link
        if len(content) > room:
            content = content[:room - 4] + "...\n"
        content += report_link

        payload = {
            "content": content,
            "allowed_mentions": {"parse": []},  # text from a PR must not be able to ping @everyone
        }

        async with httpx.AsyncClient(timeout=10) as client:
            try:
                response = await client.post(self.webhook_url, json=payload)
                response.raise_for_status()
            except Exception as e:
                # The error text would contain the secret webhook URL.
                logger.warning("Failed to send Discord notification: %s %s", type(e).__name__,
                               getattr(getattr(e, "response", None), "status_code", ""))
