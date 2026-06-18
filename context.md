# Verto - Project Context

This file serves as a living document to track the architecture, tech stack, and progress of the Verto project. It should be updated whenever major architectural changes or new features are introduced.

## 🚀 Project Overview
**Verto** is an AI-powered, agentic pre-deployment guardrail. It runs as a GitHub App that automatically performs heuristic checks and agentic auto-fixes on pull requests before they are merged, catching infrastructure and configuration errors before they crash production.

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
- **Core Endpoints:** `/webhooks/github`, `/api/checks`, `/api/stats`
- **Database:** Neon Serverless Postgres (SQLAlchemy ORM)

### AI & Integrations
- **AI Engine:** Groq API (LLaMA 3.1) for fast inference. Used for PR summaries and generating auto-fix code blocks.
- **GitHub App:** Receives webhooks on PR events (`opened`, `synchronize`). Uses PyGithub to fetch PR diffs, update commit status, and post review comments/suggestions.
- **Notifications:** Webhook integrations for Slack and Discord to notify teams of check results.

## ✅ Features Implemented So Far
1. **GitHub PR Webhook Processor:** Listens to PR events and triggers background tasks.
2. **Heuristic Check Engine:** Scans for:
   - Missing Environment Variables (comparing code usage against `.env.example`).
   - Risky Database Migrations (e.g., dropping columns, changing primary keys).
   - N+1 Query Patterns (ORM loops).
3. **Agentic Auto-Fixes:** When an issue is detected, Verto queries Groq to generate the exact code fix and posts it directly to the GitHub PR as a clickable "Commit suggestion".
4. **Automated PR Summaries:** Posts a comprehensive comment on the PR containing an AI-generated summary, a confidence score out of 100, and a breakdown of all passed/failed checks.
5. **Full-Stack Dashboard:** A secure Next.js dashboard where authenticated users can view the history and details of all past PR checks stored in the Postgres database.
6. **Security & Compliance Hardened:**
   - Implemented strict rate limiting (`slowapi`) on all API endpoints.
   - Removed development auth bypasses and securely rotated all compromised secrets out of Git history.
   - Honest, simplified legal pages (Privacy Policy & Terms of Service) that accurately reflect the app's scope without hallucinated enterprise compliance clauses.
   - Simplified landing page pricing aligned perfectly with the "Community Free Tier" on GitHub Marketplace.
7. **GitHub Marketplace Submission:** Successfully completed the entire GitHub Marketplace publishing checklist and resolved all pre-review compliance red flags. Currently pending manual review by GitHub.

## 📝 Next Steps / Upcoming
*(Add future goals or pending features here)*
- Await GitHub Marketplace approval.
- Implement user-configurable custom rules via the dashboard.
- Set up Stripe billing (for future paid plans).
