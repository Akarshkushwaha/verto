import os
import asyncio
from fastapi import FastAPI, Request, BackgroundTasks, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from checks import CheckRunner
from services import GroqService, SlackService, DiscordService, GitHubService

load_dotenv()

app = FastAPI(title="Verto API", description="Pre-deployment Check API", version="1.0.0")

# Initialize services
check_runner = CheckRunner()
groq_service = GroqService()
github_service = GitHubService()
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
    try:
        signature = request.headers.get("X-Hub-Signature-256")
        body = await request.body()
        
        if not github_service.verify_signature(body, signature):
            raise HTTPException(status_code=401, detail="Invalid signature")
            
        payload = await request.json()
        event_type = request.headers.get("X-GitHub-Event")
        
        if event_type == "pull_request":
            action = payload.get("action")
            if action in ["opened", "synchronize", "reopened", "ready_for_review"]:
                installation_id = payload.get("installation", {}).get("id")
                repo_full_name = payload.get("repository", {}).get("full_name")
                pr = payload.get("pull_request", {})
                commit_sha = pr.get("head", {}).get("sha")
                
                if installation_id and repo_full_name and commit_sha:
                    github_service.set_commit_status(
                        installation_id=installation_id,
                        repo_full_name=repo_full_name,
                        commit_sha=commit_sha,
                        state="pending",
                        description="Verto is running pre-deployment checks..."
                    )
                
                background_tasks.add_task(process_pull_request, payload)
                return JSONResponse(content={"status": "checks_triggered"}, status_code=202)
                
        return JSONResponse(content={"status": "ignored"}, status_code=200)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error handling webhook: {e}")
        return JSONResponse(content={"error": str(e)}, status_code=400)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
