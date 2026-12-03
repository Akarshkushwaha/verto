import logging
import os
from typing import Any, Dict, List

import httpx

logger = logging.getLogger("verto.notify")


class SlackService:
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

        # Slack Block Kit message
        blocks = [
            {
                "type": "header",
                "text": {
                    "type": "plain_text",
                    "text": f"🚦 VERTO — {pr_info.get('repo_name')} {pr_info.get('version', '')}"
                }
            },
            {
                "type": "section",
                "text": {
                    "type": "mrkdwn",
                    "text": f"*PR #{pr_info.get('pr_number')}* — {pr_info.get('pr_title')}\n──────────────────────────────────────\n*Confidence:* {groq_summary.get('confidence_score')}/100 — {status_emoji} *{groq_summary.get('status')}*"
                }
            }
        ]

        # Add individual check results
        checks_text = ""
        for result in check_results:
            emoji = {"safe": "✅", "caution": "⚠️", "danger": "🔴"}.get(result["status"], "ℹ️")
            checks_text += f"{emoji} *{result['check_name']}*: {result['finding']}\n"
        
        blocks.append({
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": checks_text
            }
        })

        # Add Groq summary recommendation
        blocks.append({
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": f"*Action required:*\n{groq_summary.get('summary_text')}"
            }
        })

        blocks.append({
            "type": "context",
            "elements": [
                {
                    "type": "mrkdwn",
                    "text": f"<{os.environ.get('DASHBOARD_URL', 'https://verto-phi.vercel.app')}/dashboard/history|View Full Report →>"
                }
            ]
        })

        summary_text = groq_summary.get('summary_text') or "No summary available"
        payload = {
            "text": f"Verto Deploy Check: {groq_summary.get('status')} - {summary_text[:100]}...",
            "blocks": blocks
        }

        async with httpx.AsyncClient(timeout=10) as client:
            try:
                response = await client.post(self.webhook_url, json=payload)
                response.raise_for_status()
            except Exception as e:
                logger.warning("Failed to send Slack notification: %s", e)
