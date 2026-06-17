from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
import datetime

Base = declarative_base()

class UserInstallation(Base):
    __tablename__ = "user_installations"
    id = Column(Integer, primary_key=True, index=True)
    clerk_user_id = Column(String, index=True)
    github_installation_id = Column(String, index=True)
    slack_webhook_url = Column(String, nullable=True)
    discord_webhook_url = Column(String, nullable=True)
    vercel_access_token = Column(String, nullable=True)
    vercel_project_id = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
class DeployCheck(Base):
    __tablename__ = "deploy_checks"
    id = Column(Integer, primary_key=True, index=True)
    installation_id = Column(String, index=True)
    pr_number = Column(Integer, index=True)
    repo_name = Column(String, index=True)
    commit_sha = Column(String, index=True)
    status = Column(String) # pending, success, failed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
class CheckResult(Base):
    __tablename__ = "check_results"
    id = Column(Integer, primary_key=True, index=True)
    deploy_check_id = Column(Integer, ForeignKey("deploy_checks.id"))
    check_name = Column(String) # e.g. "Database Migration Classifier"
    status = Column(String) # pass, fail, warn
    details = Column(JSON)
    
    deploy_check = relationship("DeployCheck", backref="results")

class CustomRule(Base):
    __tablename__ = "custom_rules"
    id = Column(Integer, primary_key=True, index=True)
    installation_id = Column(String, index=True)
    name = Column(String, index=True)
    regex_pattern = Column(String)
    failure_level = Column(String) # danger, caution
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
