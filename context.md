# Verto - Project Context

This file serves as a living document to track the architecture, tech stack, and progress of the Verto project. It should be updated whenever major architectural changes or new features are introduced.

## 🚀 Project Overview
**Verto** is an AI-powered, agentic pre-deployment guardrail and config archaeology platform. It runs as a GitHub App that automatically intercepts pull requests to perform heuristic checks, neuro-symbolic graph memory audits, and agentic auto-fixes before code is merged—preventing database outages, N+1 queries, memory exhaustion, and configuration mistakes before they crash production.

## 🏗️ Tech Stack & Architecture

### Frontend (Dashboard & Landing Page)
- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS, Lucide Icons
- **Authentication:** Clerk
- **Hosting:** Vercel (`verto-phi.vercel.app`)
- **Key Pages:** Landing Page, Pricing, Dashboard History, Privacy Policy, Terms of Service

### Backend (API & Worker)
- **Framework:** FastAPI (Python)
- **Hosting:** Render (`verto-qvck.onrender.com`)
- **Core Endpoints:** `/webhooks/github`, `/api/checks`, `/api/stats`, `/api/incidents`
- **Database:** Neon Serverless Postgres (SQLAlchemy ORM)
- **Graph Memory:** Cognee 1.2.2 (Neuro-Symbolic Graph Memory using FastEmbed & Groq LLaMA 3.3)

### AI & Integrations
- **AI Engine:** Groq API (LLaMA 3.3 / 3.1) for fast inference, PR summaries, and Cognee graph reasoning.
- **Graph & Vector Engine:** Cognee (supports both Open Source local embedded SQLite/vector stores and Cognee Cloud API mode via `COGNEE_MODE=cloud`).
- **GitHub App:** Receives webhooks on PR events (`opened`, `synchronize`). Uses PyGithub to fetch PR diffs, update commit status, and post review comments/suggestions.
- **Notifications:** Webhook integrations for Slack and Discord to notify teams of check results.

## ✅ Features Implemented So Far
1. **GitHub PR Webhook Processor:** Listens to PR events and triggers background tasks.
2. **AI-Powered Check Engines:**
   - 🧠 **Config Archaeology & Graph Memory:** Audits modified environment variables against historical Git commits, PR discussions, and past production outages using Cognee neuro-symbolic graph memory. Generates instant Danger Scores (`0–100`) and enforces Safe Operating Boundaries (`5 ≤ value ≤ 15`).
   - ⚡ **Performance Checks:** Catches N+1 query patterns and inefficient loops that could silently degrade application performance.
   - 🔐 **Environment Variable Validator:** Pulls live environment variables directly from Vercel API and cross-references them against PR diffs.
   - 💾 **Database Migration Classifier:** Scans git diffs for dangerous database operations (e.g., `DROP TABLE`, `DELETE`, changing primary keys).
3. **Self-Improving Negative Feedback Loop (`POST /api/incidents`):** When a production outage or P1 incident occurs, submitting an incident report feeds negative feedback directly back into Cognee's knowledge graph (`await cognee.remember(...)`), permanently increasing the danger score for that variable so no engineer repeats the mistake.
4. **Agentic Auto-Fixes:** When an issue is detected, Verto queries Groq to generate the exact code fix and posts it directly to the GitHub PR as a clickable "Commit suggestion".
5. **Automated PR Summaries:** Posts a comprehensive comment on the PR containing an AI-generated summary, a confidence score out of 100, and a breakdown of all passed/failed checks.
6. **Full-Stack Dashboard:** A secure Next.js dashboard where authenticated users can view the history and details of all past PR checks stored in Postgres.
7. **Security & Compliance Hardened:**
   - Strict rate limiting (`slowapi`) on all API endpoints.
   - Dual-mode Cognee initialization (`init_cognee_prod`) supporting zero-config local inference and cloud API integration.
8. **GitHub Marketplace Submission:** Fully compliant and submitted for manual review by GitHub.

## 📝 Next Steps / Upcoming
- Y-Combinator application submission (Deadline: July 27th).
- Await GitHub Marketplace approval.
- Implement user-configurable custom rules via the dashboard.
