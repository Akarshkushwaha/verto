import httpx
import os
from typing import Dict, Any, List

class DiscordService:
    def __init__(self, webhook_url: str = None):
        self.webhook_url = webhook_url

    async def send_notification(self, pr_info: Dict[str, str], check_results: List[Dict[str, Any]], groq_summary: Dict[str, Any]):
        if not self.webhook_url:
            print("Warning: DISCORD_WEBHOOK_URL not configured. Skipping Discord notification.")
            return

        status_emoji = {
            "SAFE": "🟢",
            "CAUTION": "⚠️",
            "DANGER": "🔴"
        }.get(groq_summary.get("status", "CAUTION"), "⚠️")

        # Format according to blueprint:
        # 🚦 **VERTO — api-service v2.5.0**
        # PR #247 · Confidence: **61/100** · ⚠️ CAUTION
        # 
        # ✅ Env vars — All 12 present
        # ...
        
        header = f"🚦 **VERTO — {pr_info.get('repo_name')} {pr_info.get('version', '')}**\n"
        meta = f"PR #{pr_info.get('pr_number')} · Confidence: **{groq_summary.get('confidence_score')}/100** · {status_emoji} {groq_summary.get('status')}\n"
        divider = "──────────────────────────────────────\n"
        
        checks_text = ""
        for result in check_results:
            emoji = {"safe": "✅", "caution": "⚠️", "danger": "🔴"}.get(result["status"], "ℹ️")
            checks_text += f"{emoji} **{result['check_name']}** — {result['finding']}\n"
            
        action_text = f"\n**{groq_summary.get('summary_text')}**\n"
        report_link = f"[Full report]({os.environ.get('DASHBOARD_URL', 'https://verto-phi.vercel.app')}/dashboard/history)"

        content = f"{header}{meta}{divider}{checks_text}{action_text}{report_link}"
        if len(content) > 2000:
            content = content[:1996] + "..."

        payload = {
            "content": content
        }

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(self.webhook_url, json=payload)
                response.raise_for_status()
            except Exception as e:
                print(f"Failed to send Discord notification: {e}")
