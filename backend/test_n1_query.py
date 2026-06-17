from db import SessionLocal
from models import DeployCheck, CheckResult

def get_recent_checks():
    db = SessionLocal()
    checks = db.query(DeployCheck).all()
    
    # Intentional N+1 Query!
    for check in checks:
        results = db.query(CheckResult).filter(CheckResult.deploy_check_id == check.id).all()
        print(f"Check {check.id} has {len(results)} results")
