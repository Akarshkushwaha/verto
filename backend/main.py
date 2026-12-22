import asyncio
import logging
import os
import re
from typing import Literal

import regex
from dotenv import load_dotenv

load_dotenv()

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Request  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from fastapi.responses import JSONResponse  # noqa: E402
from pydantic import BaseModel, Field, field_validator  # noqa: E402
from slowapi import Limiter, _rate_limit_exceeded_handler  # noqa: E402
from slowapi.errors import RateLimitExceeded  # noqa: E402
from slowapi.util import get_remote_address  # noqa: E402
from sqlalchemy import case, func, text  # noqa: E402
from sqlalchemy.orm import Session, selectinload  # noqa: E402

from auth import get_current_user  # noqa: E402
from crypto import can_encrypt, decrypt_secret, encrypt_secret  # noqa: E402
from db import DATABASE_URL, get_db  # noqa: E402
from models import CustomRule, DeployCheck, Incident, UserInstallation  # noqa: E402
from checks.env_var_validator import fetch_vercel_env_keys  # noqa: E402
from pipeline import check_runner, github_service, is_stale, process_pull_request  # noqa: E402
from services.llm_service import PROVIDERS, LLMKeyError, LLMService  # noqa: E402
from services.github_service import verify_user_owns_installation  # noqa: E402

logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO"),
                    format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logging.getLogger("httpx").setLevel(logging.WARNING)  # its INFO lines contain secret webhook URLs
logger = logging.getLogger("verto.api")

# Behind Render's proxy, run uvicorn with --proxy-headers so this is the real client IP.
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="Verto API", description="Pre-deployment checks for GitHub pull requests", version="2.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

ALLOWED_ORIGINS = os.environ.get("CORS_ORIGINS", "https://verto-phi.vercel.app,http://localhost:3000").split(",")
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_credentials=True,
                   allow_methods=["GET", "POST", "PUT", "DELETE"], allow_headers=["Authorization", "Content-Type"])

PR_ACTIONS = {"opened", "synchronize", "reopened", "ready_for_review"}


# ---------------------------------------------------------------- helpers
def installation_ids_for(user: dict, db: Session) -> list[str]:
    """Tenant boundary: every dashboard query is scoped to the caller's installations."""
    rows = db.query(UserInstallation.github_installation_id).filter(UserInstallation.clerk_user_id == user["sub"]).all()
    return [r[0] for r in rows]


def first_installation(user: dict, db: Session) -> UserInstallation | None:
    return (db.query(UserInstallation).filter(UserInstallation.clerk_user_id == user["sub"])
            .order_by(UserInstallation.id).first())


def primary_installation(user: dict, db: Session) -> UserInstallation:
    inst = first_installation(user, db)
    if not inst:
        raise HTTPException(status_code=400, detail="No GitHub App installation linked. Install the app first.")
    return inst


def utc_iso(value) -> str:
    """Stored times are naive UTC. Without the Z, browsers read them as local time."""
    return value.isoformat() + "Z"


def serialize_check(c: DeployCheck) -> dict:
    return {
        "id": c.id, "pr_number": c.pr_number, "repo_name": c.repo_name, "commit_sha": c.commit_sha,
        "status": "error" if is_stale(c) else c.status, "confidence_score": c.confidence_score, "summary_text": c.summary_text,
        "created_at": utc_iso(c.created_at) if c.created_at else None,
        "results": [{"check_name": r.check_name, "status": r.status, "details": r.details} for r in c.results],
    }


# ---------------------------------------------------------------- health
@app.get("/")
def read_root():
    return {"message": "Verto API is running"}


@app.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok"}


# ---------------------------------------------------------------- GitHub webhook
@app.post("/webhooks/github")
async def github_webhook(request: Request, background_tasks: BackgroundTasks):
    # Not rate limited by IP: all deliveries come from GitHub's shared IP ranges, so an IP limit
    # would drop legitimate events. The HMAC signature is the gate instead.
    body = await request.body()
    if not github_service.verify_signature(body, request.headers.get("X-Hub-Signature-256")):
        raise HTTPException(status_code=401, detail="Invalid signature")

    payload = await request.json()
    event = request.headers.get("X-GitHub-Event")

    if event == "installation" and payload.get("action") == "deleted":
        # App uninstalled: forget the link so the dashboard stops showing it.
        from db import SessionLocal
        db = SessionLocal()
        try:
            db.query(UserInstallation).filter(
                UserInstallation.github_installation_id == str(payload["installation"]["id"])).delete()
            db.commit()
        finally:
            db.close()
        return {"status": "installation_removed"}

    if event == "pull_request" and payload.get("action") in PR_ACTIONS:
        pr = payload.get("pull_request", {})
        if pr.get("draft"):
            return {"status": "ignored_draft"}
        installation_id = payload.get("installation", {}).get("id")
        repo = payload.get("repository", {}).get("full_name")
        sha = pr.get("head", {}).get("sha")
        if not (installation_id and repo and sha):
            raise HTTPException(status_code=400, detail="Malformed pull_request payload")
        # Respond fast (GitHub times out after 10s) and do the real work after the response.
        background_tasks.add_task(process_pull_request, payload)
        return JSONResponse({"status": "checks_triggered"}, status_code=202)

    return {"status": "ignored"}


# ---------------------------------------------------------------- installation linking
SHARED_SETTINGS = ("slack_webhook_url", "discord_webhook_url", "vercel_access_token", "vercel_project_id",
                   "llm_provider", "llm_model", "llm_api_key", "disabled_checks")


class LinkInstallationRequest(BaseModel):
    installation_id: str = Field(pattern=r"^\d+$")
    code: str | None = None  # GitHub OAuth code from the install redirect


@app.post("/api/link-installation")
@limiter.limit("10/minute")
def link_installation(request: Request, req: LinkInstallationRequest, user: dict = Depends(get_current_user),
                      db: Session = Depends(get_db)):
    # First, because GitHub's code works only once: reloading the setup page must not look like a failure.
    if req.installation_id in installation_ids_for(user, db):
        return {"status": "already_linked"}

    if os.environ.get("GITHUB_CLIENT_ID") and os.environ.get("GITHUB_CLIENT_SECRET"):
        # Strong check: the GitHub user who installed the app must have access to this installation.
        if not req.code or not verify_user_owns_installation(req.code, req.installation_id):
            raise HTTPException(status_code=403, detail="Could not verify you own this installation")
    elif not DATABASE_URL.startswith("sqlite"):
        # Installation ids are guessable, so without OAuth there is no proof of ownership. Fail closed.
        raise HTTPException(status_code=503, detail="This server can't verify GitHub ownership yet: "
                                                    "GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET are not set.")
    else:
        # Local development only: the installation must exist and not be claimed by someone else.
        if not github_service.installation_exists(int(req.installation_id)):
            raise HTTPException(status_code=404, detail="Installation not found")
        other = db.query(UserInstallation).filter(UserInstallation.github_installation_id == req.installation_id,
                                                  UserInstallation.clerk_user_id != user["sub"]).first()
        if other:
            raise HTTPException(status_code=403, detail="Installation already linked to another account")

    # Settings are per account in the dashboard, so another installation starts with the same ones.
    first = first_installation(user, db)
    settings = {c: getattr(first, c) for c in SHARED_SETTINGS} if first else {}
    db.add(UserInstallation(clerk_user_id=user["sub"], github_installation_id=req.installation_id, **settings))
    db.commit()
    return {"status": "linked", "installation_id": req.installation_id}


# ---------------------------------------------------------------- integrations & check config
class IntegrationsRequest(BaseModel):
    slack_webhook_url: str | None = None
    discord_webhook_url: str | None = None
    vercel_access_token: str | None = None
    vercel_project_id: str | None = None

    @field_validator("slack_webhook_url")
    @classmethod
    def validate_slack_url(cls, v):
        if v and not v.startswith("https://hooks.slack.com/"):
            raise ValueError("slack_webhook_url must start with https://hooks.slack.com/")
        return v

    @field_validator("discord_webhook_url")
    @classmethod
    def validate_discord_url(cls, v):
        # Allow-listing the host also prevents SSRF: we POST to this URL from our server.
        if v and not v.startswith("https://discord.com/api/webhooks/"):
            raise ValueError("discord_webhook_url must start with https://discord.com/api/webhooks/")
        return v


def llm_providers() -> list[dict]:
    return [{"id": pid, "name": p["name"], "default_model": p["default_model"], "keys_url": p["keys_url"]}
            for pid, p in PROVIDERS.items()]


def serialize_llm(inst: UserInstallation) -> dict | None:
    # The key itself is never sent back.
    return {"provider": inst.llm_provider, "model": inst.llm_model} if inst.llm_provider else None


@app.get("/api/integrations")
@limiter.limit("30/minute")
def get_integrations(request: Request, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    inst = first_installation(user, db)
    if not inst:
        return {"has_installation": False, "installation_count": 0, "slack_webhook_url": None,
                "discord_webhook_url": None, "vercel_access_token": None, "vercel_project_id": None,
                "disabled_checks": [], "llm": None, "llm_providers": llm_providers()}
    return {
        "has_installation": True,
        "installation_count": len(installation_ids_for(user, db)),
        "slack_webhook_url": inst.slack_webhook_url,
        "discord_webhook_url": inst.discord_webhook_url,
        "vercel_access_token": "hidden" if inst.vercel_access_token else None,  # never send secrets back
        "vercel_project_id": inst.vercel_project_id,
        "disabled_checks": inst.disabled_checks or [],
        "llm": serialize_llm(inst),
        "llm_providers": llm_providers(),
    }


@app.post("/api/integrations")
@limiter.limit("10/minute")
def update_integrations(request: Request, req: IntegrationsRequest, user: dict = Depends(get_current_user),
                        db: Session = Depends(get_db)):
    installations = db.query(UserInstallation).filter(UserInstallation.clerk_user_id == user["sub"]).all()
    if not installations:
        raise HTTPException(status_code=400, detail="No GitHub App installation linked")
    if req.vercel_access_token and not can_encrypt() and not DATABASE_URL.startswith("sqlite"):
        raise HTTPException(status_code=503, detail="This server can't store tokens safely yet: VERTO_ENCRYPTION_KEY is not set.")
    if req.vercel_access_token and req.vercel_project_id:
        token = req.vercel_access_token
        if token == "hidden":
            token = decrypt_secret(installations[0].vercel_access_token)
        if not re.fullmatch(r"[\w-]{1,100}", req.vercel_project_id) or not re.fullmatch(r"[\x21-\x7e]+", token or "") \
                or asyncio.run(fetch_vercel_env_keys(token, req.vercel_project_id)) is None:
            raise HTTPException(status_code=422, detail="Vercel didn't accept this token and project ID. Check both.")
    for inst in installations:
        if req.slack_webhook_url is not None:
            inst.slack_webhook_url = req.slack_webhook_url or None
        if req.discord_webhook_url is not None:
            inst.discord_webhook_url = req.discord_webhook_url or None
        if req.vercel_access_token is not None and req.vercel_access_token != "hidden":
            inst.vercel_access_token = encrypt_secret(req.vercel_access_token) or None
        if req.vercel_project_id is not None:
            inst.vercel_project_id = req.vercel_project_id or None
    db.commit()
    return {"status": "success"}


class LLMKeyRequest(BaseModel):
    provider: str
    api_key: str | None = Field(default=None, max_length=400)  # empty = keep the saved key, e.g. to change the model
    model: str | None = Field(default=None, max_length=120)


@app.put("/api/llm")
@limiter.limit("10/minute")
def save_llm_key(request: Request, req: LLMKeyRequest, user: dict = Depends(get_current_user),
                 db: Session = Depends(get_db)):
    if req.provider not in PROVIDERS:
        raise HTTPException(status_code=422, detail="Unknown AI provider")
    if not can_encrypt():
        raise HTTPException(status_code=503, detail="This server can't store keys safely yet: VERTO_ENCRYPTION_KEY is not set.")
    inst = primary_installation(user, db)
    api_key = (req.api_key or "").strip()
    if not api_key and inst.llm_provider == req.provider:
        api_key = decrypt_secret(inst.llm_api_key) or ""
    if not re.fullmatch(r"[\x21-\x7e]{8,400}", api_key):
        raise HTTPException(status_code=422, detail="Paste your full API key.")
    model = (req.model or "").strip() or PROVIDERS[req.provider]["default_model"]
    db.rollback()  # give the connection back to the pool while we wait for the provider

    try:
        asyncio.run(LLMService(api_key, req.provider, model, own_key=True).verify())
    except LLMKeyError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    for row in db.query(UserInstallation).filter(UserInstallation.clerk_user_id == user["sub"]).all():
        row.llm_provider, row.llm_model, row.llm_api_key = req.provider, model, encrypt_secret(api_key)
    db.commit()
    return {"provider": req.provider, "model": model}


@app.delete("/api/llm")
@limiter.limit("10/minute")
def delete_llm_key(request: Request, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    for row in db.query(UserInstallation).filter(UserInstallation.clerk_user_id == user["sub"]).all():
        row.llm_provider = row.llm_model = row.llm_api_key = None
    db.commit()
    return {"status": "deleted"}


@app.get("/api/check-engines")
def list_check_engines(user: dict = Depends(get_current_user)):
    return check_runner.check_ids


class CheckConfigRequest(BaseModel):
    disabled_checks: list[str]


@app.put("/api/check-config")
@limiter.limit("10/minute")
def update_check_config(request: Request, req: CheckConfigRequest, user: dict = Depends(get_current_user),
                        db: Session = Depends(get_db)):
    valid = {c["id"] for c in check_runner.check_ids}
    unknown = set(req.disabled_checks) - valid
    if unknown:
        raise HTTPException(status_code=422, detail=f"Unknown check ids: {sorted(unknown)}")
    installations = db.query(UserInstallation).filter(UserInstallation.clerk_user_id == user["sub"]).all()
    if not installations:
        raise HTTPException(status_code=400, detail="No GitHub App installation linked")
    for inst in installations:
        inst.disabled_checks = sorted(set(req.disabled_checks))
    db.commit()
    return {"disabled_checks": sorted(set(req.disabled_checks))}


# ---------------------------------------------------------------- custom rules
class RuleCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    regex_pattern: str = Field(min_length=1, max_length=500)
    failure_level: Literal["danger", "caution"]

    @field_validator("regex_pattern")
    @classmethod
    def validate_regex_pattern(cls, v):
        try:
            regex.compile(v, flags=regex.MULTILINE)  # same engine and flags as the scanner
        except regex.error as exc:
            raise ValueError(f"Invalid regex pattern: {exc}")
        return v


def serialize_rule(r: CustomRule) -> dict:
    return {"id": r.id, "name": r.name, "regex_pattern": r.regex_pattern,
            "failure_level": r.failure_level, "is_active": r.is_active}


@app.get("/api/rules")
@limiter.limit("30/minute")
def get_rules(request: Request, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    rules = db.query(CustomRule).filter(CustomRule.installation_id.in_(installation_ids_for(user, db))).all()
    return [serialize_rule(r) for r in rules]


@app.post("/api/rules")
@limiter.limit("10/minute")
def create_rule(request: Request, rule: RuleCreate, user: dict = Depends(get_current_user),
                db: Session = Depends(get_db)):
    inst = primary_installation(user, db)
    new_rule = CustomRule(installation_id=inst.github_installation_id, name=rule.name,
                          regex_pattern=rule.regex_pattern, failure_level=rule.failure_level, is_active=True)
    db.add(new_rule)
    db.commit()
    db.refresh(new_rule)
    return serialize_rule(new_rule)


@app.delete("/api/rules/{rule_id}")
@limiter.limit("10/minute")
def delete_rule(request: Request, rule_id: int, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    rule = db.get(CustomRule, rule_id)
    # 404 for both "missing" and "not yours" so ids of other tenants can't be probed.
    if not rule or rule.installation_id not in installation_ids_for(user, db):
        raise HTTPException(status_code=404, detail="Rule not found")
    db.delete(rule)
    db.commit()
    return {"status": "deleted"}


# ---------------------------------------------------------------- incidents (config archaeology memory)
class IncidentCreate(BaseModel):
    config_key: str = Field(pattern=r"^[A-Z][A-Z0-9_]{2,99}$")
    severity: Literal["P0", "P1", "P2", "P3"] = "P1"
    notes: str = Field(default="", max_length=2000)
    repo_name: str | None = Field(default=None, max_length=200)  # "owner/repo"; None = all repos
    safe_min: float | None = None
    safe_max: float | None = None


def serialize_incident(i: Incident) -> dict:
    return {"id": i.id, "config_key": i.config_key, "severity": i.severity, "notes": i.notes,
            "repo_name": i.repo_name, "safe_min": i.safe_min, "safe_max": i.safe_max,
            "created_at": utc_iso(i.created_at) if i.created_at else None}


@app.post("/api/incidents", summary="Record a production incident against a config key")
@limiter.limit("10/minute")
def record_incident(request: Request, req: IncidentCreate, user: dict = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    if req.safe_min is not None and req.safe_max is not None and req.safe_min > req.safe_max:
        raise HTTPException(status_code=422, detail="safe_min must be <= safe_max")
    inst = primary_installation(user, db)
    incident = Incident(installation_id=inst.github_installation_id, **req.model_dump())
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return serialize_incident(incident)


@app.get("/api/incidents")
@limiter.limit("30/minute")
def list_incidents(request: Request, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (db.query(Incident).filter(Incident.installation_id.in_(installation_ids_for(user, db)))
            .order_by(Incident.created_at.desc()).limit(100).all())
    return [serialize_incident(i) for i in rows]


@app.delete("/api/incidents/{incident_id}")
@limiter.limit("10/minute")
def delete_incident(request: Request, incident_id: int, user: dict = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    inc = db.get(Incident, incident_id)
    if not inc or inc.installation_id not in installation_ids_for(user, db):
        raise HTTPException(status_code=404, detail="Incident not found")
    db.delete(inc)
    db.commit()
    return {"status": "deleted"}


# ---------------------------------------------------------------- history & stats
@app.get("/api/stats")
@limiter.limit("60/minute")
def get_stats(request: Request, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    # One round trip with conditional aggregation instead of three COUNT queries.
    total, safe, danger = db.query(
        func.count(DeployCheck.id),
        func.sum(case((DeployCheck.status == "success", 1), else_=0)),
        func.sum(case((DeployCheck.status == "failed", 1), else_=0)),
    ).filter(DeployCheck.installation_id.in_(installation_ids_for(user, db))).one()
    return {"total_checks": total or 0, "safe_count": safe or 0, "danger_count": danger or 0}


@app.get("/api/checks")
@limiter.limit("60/minute")
def get_checks(request: Request, limit: int = 50, offset: int = 0, user: dict = Depends(get_current_user),
               db: Session = Depends(get_db)):
    limit = max(1, min(limit, 100))
    checks = (
        db.query(DeployCheck)
        .options(selectinload(DeployCheck.results))  # 2 queries total instead of 1 + N
        .filter(DeployCheck.installation_id.in_(installation_ids_for(user, db)))
        .order_by(DeployCheck.created_at.desc(), DeployCheck.id.desc())
        .offset(max(offset, 0)).limit(limit)
        .all()
    )
    return [serialize_check(c) for c in checks]


@app.get("/api/checks/{check_id}")
@limiter.limit("60/minute")
def get_check(request: Request, check_id: int, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    c = db.get(DeployCheck, check_id)
    if not c or c.installation_id not in installation_ids_for(user, db):
        raise HTTPException(status_code=404, detail="Check not found")
    return serialize_check(c)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.environ.get("PORT", 8000)), reload=True)
