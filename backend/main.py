import os
import asyncio
from fastapi import FastAPI, Request, BackgroundTasks
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from checks import CheckRunner
from services import GroqService, SlackService, DiscordService

load_dotenv()

app = FastAPI(title="Verto API", description="Pre-deployment Check API", version="1.0.0")

# Initialize services
check_runner = CheckRunner()
groq_service = GroqService()
slack_service = SlackService(webhook_url=os.getenv("SLACK_WEBHOOK_URL"))
discord_service = DiscordService(webhook_url=os.getenv("DISCORD_WEBHOOK_URL"))

async def process_pull_request(payload: dict):
    print(f"[{payload.get('repository', {}).get('name', 'unknown-repo')}] Starting background deploy checks...")
    try:
        # Extract mock PR info (in reality, extract from payload)
        pr_info = {
            "repo_name": payload.get("repository", {}).get("name", "unknown-repo"),
            "pr_number": payload.get("pull_request", {}).get("number", "unknown"),
            "pr_title": payload.get("pull_request", {}).get("title", "unknown-title"),
            "version": "v1.0.0" # Mock version
        }

        # Extract mock PR data for checks
        pr_data = {
            "diff": "mock diff content with process.env.API_KEY and def down()",
            "filenames": ["src/index.js", "migrations/001_init.py"]
        }

        # Run checks
        print("Running checks...")
        results = await check_runner.run_all(pr_data)
        results_dict = [r.dict() for r in results]
        print(f"Checks completed: {results_dict}")

        # Generate summary
        print("Generating LLM summary via Groq...")
        summary = await groq_service.generate_summary(results_dict, pr_info)
        print(f"Groq summary response: {summary}")

        # Send notifications (Slack & Discord)
        print("Dispatching Slack and Discord notifications...")
        await asyncio.gather(
            slack_service.send_notification(pr_info, results_dict, summary),
            discord_service.send_notification(pr_info, results_dict, summary)
        )
        print("Notifications dispatched successfully!")
    except Exception as e:
        print(f"Error processing pull request background task: {e}")

@app.get("/")
def read_root():
    return {"message": "Verto API is running"}

@app.post("/webhooks/github")
async def github_webhook(request: Request, background_tasks: BackgroundTasks):
    """
    Endpoint to receive GitHub webhooks.
    """
    try:
        payload = await request.json()
        event_type = request.headers.get("X-GitHub-Event")
        
        # For testing, we can accept any payload if event_type is not present
        if event_type == "pull_request" or event_type is None:
            action = payload.get("action", "opened")
            if action in ["opened", "synchronize", "ready_for_review"]:
                background_tasks.add_task(process_pull_request, payload)
                return JSONResponse(content={"status": "checks_triggered"}, status_code=202)
                
        return JSONResponse(content={"status": "ignored"}, status_code=200)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=400)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
