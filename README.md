# 🚀 Verto

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Next JS](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/postgresql-4169e1?style=for-the-badge&logo=postgresql&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)

**Verto** is an automated, AI-powered pre-deployment safety checklist for modern engineering teams. 

It acts as a native GitHub App that intercepts your Pull Requests, runs a battery of highly specific Check Engines to detect high-risk changes, and posts an AI-generated risk summary directly on your PR and to your team's Slack or Discord. If a critical danger is detected, Verto automatically flags the Pull Request to prevent broken deployments.

### 🔗 Live Environments
- **Frontend Dashboard:** [https://verto-phi.vercel.app](https://verto-phi.vercel.app)
- **GitHub App:** [Verto Deploy Checker](https://github.com/apps/verto-deploy-checker)

---

## ✨ Features

- **Zero-Config Setup**: Get up and running in under 2 minutes. Install the Verto GitHub App on your repository, and it automatically starts reviewing pull requests—no YAML configuration or CI changes needed.
- **Automated GitHub PR Reviews**: Natively integrates with GitHub Webhooks to intercept `pull_request` events, running checks in parallel and posting a structured summary comment directly on the PR.
- **AI-Powered Check Engines**:
  - 🔐 **Environment Variable Validator**: Ensures no `.env` variables were added or deleted without being properly handled in the codebase.
  - 💾 **Database Migration Classifier**: Scans the git diff for dangerous database operations (e.g., `DROP TABLE`, `DELETE`, changing primary keys) in migration files.
  - ⚡ **Performance Checks**: Catches N+1 query patterns and inefficient loops that could silently degrade your application's performance.
- **Modern Dashboard & Authentication**: A beautiful, real-time Next.js dashboard secured by **Clerk** to visualize deployment safety, check breakdowns, and historical PR results.
- **ChatOps Notifications**: Sends intelligent, LLM-generated summaries of the PR's safety directly to your Slack and Discord channels.
- **Serverless PostgreSQL Database**: Uses Neon DB to permanently persist the history of all deploy checks and engine findings.

## 🛠️ Tech Stack

### Frontend (Dashboard)
- **Framework**: Next.js (App Router)
- **Authentication**: Clerk
- **Styling**: Tailwind CSS, Lucide Icons
- **Deployment**: Vercel

### Backend (API & Webhooks)
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL (via Neon)
- **ORM**: SQLAlchemy + Alembic (Migrations)
- **AI Integration**: Groq API (LLaMA 3)
- **Integrations**: PyGithub, Slack Webhooks, Discord Webhooks
- **Deployment**: Render

## 🚀 Getting Started Locally

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL database
- GitHub App credentials
- Groq API Key
- Clerk API Keys

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set up your environment variables
cp .env.example .env

# Run database migrations
alembic upgrade head

# Start the server
uvicorn main:app --reload
```

### Frontend Setup
```bash
cd dashboard
npm install

# Set up Clerk and API environment variables
cp .env.local.example .env.local

# Start the dashboard
npm run dev
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

Resolves #8
