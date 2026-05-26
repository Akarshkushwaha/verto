# 🚀 Verto

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Next JS](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/postgresql-4169e1?style=for-the-badge&logo=postgresql&logoColor=white)

**Verto** is an automated, AI-powered pre-deployment safety checklist for modern engineering teams. 

It acts as a native GitHub App that intercepts your Pull Requests, runs a battery of highly specific Check Engines to detect high-risk changes, and posts an AI-generated risk summary to your team's Slack or Discord. If a critical danger is detected, Verto automatically blocks the Pull Request from being merged.

### 🔗 Live Environments
- **Frontend Dashboard:** [https://verto-phi.vercel.app](https://verto-phi.vercel.app)
- **Backend API:** [https://verto-qvck.onrender.com/](https://verto-qvck.onrender.com/)

---

## ✨ Features

- **GitHub App Integration**: Natively integrates with GitHub Webhooks to intercept `pull_request` events and instantly post Commit Status updates to block unsafe merges.
- **5 Custom Check Engines**:
  - 🔐 **Environment Variable Validator**: Ensures no `.env` variables were deleted without being removed from the codebase.
  - 📝 **Rollback Plan Verifier**: Uses the Groq LLM to read the PR description and ensure the developer wrote a valid rollback plan.
  - 💾 **Database Migration Classifier**: Scans the git diff for dangerous database operations (e.g., `DROP TABLE`, `DELETE`) in `.sql` or `alembic` migration files.
  - 🚦 **Traffic Window Checker**: Integrates with Grafana to ensure traffic is below the safety threshold, and blocks high-risk deployments on Friday evenings or Weekends.
  - 🏗️ **Infrastructure Diff Scanner**: Flags any changes to `.tf` (Terraform) or CDK files and alerts the DevOps team.
- **ChatOps Notifications**: Sends an intelligent, LLM-generated summary of the PR's safety directly to your Slack and Discord channels.
- **Serverless PostgreSQL Database**: Uses Neon DB to permanently persist the history of all deploy checks and engine findings.
- **Next.js Dashboard**: A beautiful, real-time interface to visualize deployment safety, blocked PRs, and historical check results.

## 🛠️ Tech Stack

### Frontend (Dashboard)
- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS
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

# Start the dashboard
npm run dev
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

Closes #1
