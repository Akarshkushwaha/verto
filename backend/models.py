from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Team(Base):
    __tablename__ = "teams"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    slack_webhook_url = Column(String, nullable=True)
    discord_webhook_url = Column(String, nullable=True)
    
    deploy_checks = relationship("DeployCheck", back_populates="team")

class DeployCheck(Base):
    __tablename__ = "deploy_checks"
    id = Column(Integer, primary_key=True, index=True)
    pr_number = Column(Integer, index=True)
    repository = Column(String, index=True)
    commit_sha = Column(String)
    status = Column(String, default="pending") # pending, safe, caution, danger
    confidence_score = Column(Integer, nullable=True)
    summary_text = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    team_id = Column(Integer, ForeignKey("teams.id"))
    team = relationship("Team", back_populates="deploy_checks")
    
    results = relationship("CheckResult", back_populates="deploy_check", cascade="all, delete")

class CheckResult(Base):
    __tablename__ = "check_results"
    id = Column(Integer, primary_key=True, index=True)
    deploy_check_id = Column(Integer, ForeignKey("deploy_checks.id"))
    check_name = Column(String) # e.g. "Env Var Validator"
    status = Column(String) # safe, caution, danger
    finding = Column(String)
    recommendation = Column(String, nullable=True)
    raw_data = Column(JSON, nullable=True)
    
    deploy_check = relationship("DeployCheck", back_populates="results")
