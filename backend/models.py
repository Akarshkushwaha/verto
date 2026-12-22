import datetime

from sqlalchemy import JSON, Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


def utcnow() -> datetime.datetime:
    return datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)


class UserInstallation(Base):
    """Links a dashboard user (Clerk) to a GitHub App installation, plus per-installation settings."""
    __tablename__ = "user_installations"
    id = Column(Integer, primary_key=True, index=True)
    clerk_user_id = Column(String, index=True)
    github_installation_id = Column(String, index=True)
    slack_webhook_url = Column(String, nullable=True)
    discord_webhook_url = Column(String, nullable=True)
    vercel_access_token = Column(String, nullable=True)  # encrypted at rest (see crypto.py)
    vercel_project_id = Column(String, nullable=True)
    llm_provider = Column(String, nullable=True)  # key of llm_service.PROVIDERS; None = Verto's shared key
    llm_model = Column(String, nullable=True)
    llm_api_key = Column(String, nullable=True)  # encrypted at rest
    disabled_checks = Column(JSON, nullable=True)  # list of check ids switched off in the dashboard
    created_at = Column(DateTime, default=utcnow)


class DeployCheck(Base):
    """One analysis run for one commit of one pull request."""
    __tablename__ = "deploy_checks"
    id = Column(Integer, primary_key=True, index=True)
    installation_id = Column(String, index=True)
    pr_number = Column(Integer, index=True)
    repo_name = Column(String, index=True)  # "owner/repo"
    commit_sha = Column(String, index=True)
    status = Column(String)  # pending, success, failed, error
    confidence_score = Column(Integer, nullable=True)
    summary_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utcnow)

    results = relationship("CheckResult", back_populates="deploy_check", cascade="all, delete-orphan")


class CheckResult(Base):
    __tablename__ = "check_results"
    id = Column(Integer, primary_key=True, index=True)
    deploy_check_id = Column(Integer, ForeignKey("deploy_checks.id"), index=True)
    check_name = Column(String)
    status = Column(String)  # safe, caution, danger
    details = Column(JSON)  # {"finding", "recommendation", "raw_data"}

    deploy_check = relationship("DeployCheck", back_populates="results")


class CustomRule(Base):
    __tablename__ = "custom_rules"
    id = Column(Integer, primary_key=True, index=True)
    installation_id = Column(String, index=True)
    name = Column(String, index=True)
    regex_pattern = Column(String)
    failure_level = Column(String)  # danger, caution
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)


class Incident(Base):
    """A production incident tied to a config key. Feeds the Config Archaeology danger score."""
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True, index=True)
    installation_id = Column(String, index=True)
    repo_name = Column(String, nullable=True, index=True)  # None = applies to every repo of the installation
    config_key = Column(String, index=True)
    severity = Column(String)  # P0..P3
    notes = Column(Text, nullable=True)
    safe_min = Column(Float, nullable=True)
    safe_max = Column(Float, nullable=True)
    created_at = Column(DateTime, default=utcnow)


def account_installations(db, installation_id: str) -> list[str]:
    """Rules and incidents are saved on a user's first installation but apply to all of them.
    Returns this installation plus the first installation of each user linked to it."""
    ids = {installation_id}
    users = db.query(UserInstallation.clerk_user_id).filter(
        UserInstallation.github_installation_id == installation_id).all()
    for (user_id,) in users:
        first = db.query(UserInstallation.github_installation_id).filter(
            UserInstallation.clerk_user_id == user_id).order_by(UserInstallation.id).first()
        ids.add(first[0])
    return sorted(ids)
