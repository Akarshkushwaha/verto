"""Deterministic verdict and confidence score for a set of check results."""
from typing import Iterable

DANGER_PENALTY = 35
CAUTION_PENALTY = 10


def verdict(statuses: Iterable[str]) -> dict:
    statuses = list(statuses)
    dangers = statuses.count("danger")
    cautions = statuses.count("caution")
    score = max(0, 100 - DANGER_PENALTY * dangers - CAUTION_PENALTY * cautions)
    if dangers:
        status, score = "DANGER", min(score, 40)
    elif cautions:
        status, score = "CAUTION", max(min(score, 75), 41)
    else:
        status = "SAFE"
    return {"status": status, "confidence_score": score, "dangers": dangers, "cautions": cautions}


def fallback_summary(v: dict, results: list[dict]) -> str:
    flagged = [r for r in results if r["status"] != "safe"]
    if not flagged:
        return "All checks passed. No deployment risks detected."
    top = sorted(flagged, key=lambda r: r["status"] != "danger")[0]
    return f"{v['dangers']} blocking and {v['cautions']} cautionary finding(s). Most important: {top['check_name']}: {top['finding']}"
