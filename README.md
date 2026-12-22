# Verto: pre-deployment checks for pull requests

Verto is a GitHub App that reviews every pull request for the kinds of change that break production but slip through code review: missing environment variables, destructive database migrations, config values that caused outages before, and N+1 queries. It posts the result as a commit status and a PR comment. For N+1 queries it also suggests a fix that the author can apply with one click.

- **Dashboard:** https://verto-phi.vercel.app
- **GitHub App:** https://github.com/apps/verto-deploy-checker

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/landing-dark.png">
  <img alt="Verto landing page: a train carrying a pull request waits at a signal while the checks run" src="docs/screenshots/landing-light.png">
</picture>

---

## What it checks

| Engine | What it looks at | Result |
|---|---|---|
| **Env Var Validator** | New `process.env.X`, `os.getenv("X")`, `import.meta.env.X` references in added lines | Danger if the variable is missing from the Vercel production environment (when connected) or the repo's `.env.example` |
| **Database Migration Classifier** | Added lines in migration files and `.sql` | Danger for `DROP TABLE/COLUMN`, `TRUNCATE`, unbounded `DELETE`, `NOT NULL` without default, renames. Caution for non-concurrent index builds and column type changes |
| **Rollback Plan Verifier** | New migration files | Caution if there is no working `downgrade()` / `down` (an empty `pass` doesn't count) |
| **Performance & N+1 Queries** | Loops in Python (indentation) and JS/TS (bracket depth) | Danger if an ORM/DB call runs inside the loop body. Triggers the auto-fixer |
| **Config Archaeology** | `KEY=value` changes in `.env*`, YAML, TOML, INI and settings files | 0–100 danger score from incidents your team recorded, git history of the key, and recorded safe ranges |
| **Custom Rules** | Your own regex rules, run against added lines | Danger or caution, as you configure |
| **Infrastructure Diff Scanner** | Terraform, CDK, k8s, Docker, CI workflows, deploy config | Caution: needs an ops review |
| **Deploy Window Check** | Current time in the team's timezone | Caution on Friday evenings and weekends |

Every engine can be switched on or off per installation from the dashboard.

### Config Archaeology
When a PR changes a config value, Verto asks: *what happened the last time this key changed?*

1. **Incident memory.** From the dashboard (or `POST /api/incidents`), the team records an incident against a key, e.g. `DB_POOL_SIZE`, P1, "pool of 20 exhausted DB memory", safe range 5–15.
2. **Git provenance.** Verto reads recent commits to that file through the GitHub API and shows who changed the key last, and why.
3. **Score.**
   - Base 10.
   - Plus a weight for each linked incident (P0 45, P1 35, P2 20, P3 10), which halves every 180 days.
   - Plus 20 if the key is removed, and plus 10 if it is changed often.
   - A value outside a recorded safe range scores at least 85.
   - 70 or more is **danger**; 40 or more is **caution**.

The score is a plain formula, so every number in a PR comment can be explained. Values of secret-looking keys are redacted before they are stored or sent anywhere.

### Verdict and AI
The verdict is deterministic:
- Any danger result means DANGER, with a score of 40 or less.
- Otherwise any caution result means CAUTION.
- Otherwise SAFE.

The LLM (`openai/gpt-oss-120b` on Groq, configurable via `GROQ_MODEL`; users can save their own Groq, Gemini, OpenAI, xAI, Anthropic or OpenRouter key in Settings) is used only for language work: writing the summary paragraph, and rewriting the exact lines of a flagged loop for the auto-fix suggestion. If the LLM is down, Verto still posts the full report, using a template summary.

---

## The dashboard

The UI is built around a railway signal. Every pull request is a train, and Verto is the signal that lets it through or holds it. Red, amber and green mark a verdict or a status, and are not used as decoration.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-dark.png">
  <img alt="Dashboard overview: recent verdicts on a track, totals, latest pull requests and which checks raised a signal" src="docs/screenshots/dashboard-light.png">
</picture>

| History | Settings |
|---|---|
| ![History page with one held pull request open, showing the result of each check and the suggested fix](docs/screenshots/history-light.png) | ![Settings page with a switch for each check, connections and the AI key](docs/screenshots/settings-light.png) |

*Screenshots use sample data.*

- **Landing page:** an animated signal you can try. Pick a sample pull request and watch it get cleared or held.
- **Overview:** the latest verdicts, the clear rate, and which checks raise a signal most.
- **History:** search and filter every run, and open one to see each check's finding and fix.
- **Settings:** switch checks on or off, connect Slack, Discord and Vercel, add your own AI key, and manage custom rules and incidents.
- **Light and dark mode:** follows your system at first, then remembers your choice.

---

## Architecture

![Verto architecture: current design and the scaled-out design](docs/architecture.svg)

### Request flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant GH as GitHub
    participant API as Verto API (FastAPI)
    participant Checks as Check engines
    participant DB as Postgres (Neon)
    participant LLM as LLM (Groq or the user's own key)

    Dev->>GH: open / push to PR
    GH->>API: webhook (HMAC-signed)
    API->>API: verify signature
    API-->>GH: 202 Accepted (work continues in background)
    API->>DB: insert run (idempotent per PR and commit)
    API->>GH: commit status: pending
    API->>GH: fetch PR files + patches
    par all engines run concurrently, each with a timeout
        Checks->>GH: .env.example, git history of config keys
        Checks->>DB: custom rules, incidents
    end
    API->>API: deterministic verdict + score
    API->>LLM: summary
    API->>DB: save results
    API->>GH: commit status success/failure + PR comment (edited in place)
    opt N+1 found
        API->>LLM: rewrite flagged lines
        API->>GH: multi-line suggestion on the PR
    end
    API->>API: Slack / Discord notifications
```

**Components**
- `backend/main.py`: the HTTP API (webhook, dashboard endpoints). Auth uses Clerk JWTs (RS256, with the signing keys cached from JWKS). Rate limiting uses slowapi.
- `backend/pipeline.py`: the PR analysis pipeline, run as a background task after the webhook returns.
- `backend/checks/`: one class per engine, all behind a `BaseCheck` interface. `CheckRunner` runs the engines concurrently with `asyncio.gather`, gives each a timeout, and turns a crash into a caution result.
- `backend/services/`: the GitHub App client (installation tokens cached per installation; sync PyGithub calls moved off the event loop with `asyncio.to_thread`), the LLM client (one OpenAI-compatible client for five providers, plus Anthropic's own), Slack and Discord.
- `dashboard/`: a Next.js App Router app with Clerk. It shows history, settings, custom rules, incident memory and per-check toggles.

### Tech stack

| Layer | Choice | Why |
|---|---|---|
| Backend | FastAPI + Uvicorn | The work is I/O-bound (GitHub, LLM, DB). It is async-native, and Pydantic validation and DI come built in. |
| Frontend | Next.js (App Router) + Tailwind | One framework for the marketing pages and the dashboard. Middleware handles route protection, and it deploys natively to Vercel. |
| Auth | Clerk | Hosted auth. The backend verifies RS256 JWTs against cached JWKS public keys and stores no passwords. |
| Database | PostgreSQL (Neon) + SQLAlchemy 2 + Alembic | The data is relational and needs joins and aggregates. JSON columns hold the engine-specific details, and migrations are versioned. |
| Integration | GitHub App (PyGithub) | Short-lived, per-installation tokens with fine-grained permissions, plus webhooks and a bot identity. |
| LLM | Groq (`openai/gpt-oss-120b`) by default, or the user's own key | Fast and cheap, with an OpenAI-compatible API and JSON mode. Used for text only, never for the verdict. |
| Hosting | Render (API), Vercel (dashboard) | Git-push deploys. Render runs a long-lived process, which the background tasks need. |

### Database design

![Verto database schema](docs/database.svg)

**Data model** (Postgres, migrations with Alembic)
- `user_installations`: Clerk user ↔ GitHub installation, integration settings, disabled checks. The Vercel token and the user's AI key are Fernet-encrypted.
- `deploy_checks`: one row per analysed commit, with status, confidence score and summary.
- `check_results`: one row per engine per run, with the finding, recommendation and raw data as JSON.
- `custom_rules`, `incidents`: scoped to an installation.

**Security**
- **Webhooks:** checked with HMAC-SHA256 using a constant-time comparison.
- **Data isolation:** every dashboard query is scoped to the caller's linked installations. When a user tries to touch another tenant's object, the API returns 404 rather than 403, so object IDs can't be probed.
- **Installation linking:** verified through GitHub OAuth. You must own the account, or be an admin of every repository in the installation. Without OAuth configured, a deployed server refuses to link. The setup page also checks a `state` value, so a link sent by someone else can't silently connect their installation to your account.
- **Notifications:** results go only to the Slack or Discord channel that the installation's own user connected.
- **Browser headers:** the dashboard can't be framed by other sites (clickjacking).
- **Custom rules:** user regexes run with a timeout to prevent ReDoS.
- **Notification URLs:** Slack and Discord webhook URLs are restricted to an allow-list of hosts to prevent SSRF. LLM provider URLs are fixed in code for the same reason.

---

## Running locally

**Prerequisites:**
- Python 3.11+
- Node.js 20+
- Postgres (optional, since SQLite works for development)
- A GitHub App (permissions: Pull requests R/W, Commit statuses R/W, Contents R; events: Pull request, Installation)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env              # fill in the values
alembic upgrade head
uvicorn main:app --reload --proxy-headers
pytest                            # 115 tests: engines, scoring, pipeline, login and data isolation
```

To receive webhooks locally, expose port 8000 (e.g. `ngrok http 8000`) and set the GitHub App webhook URL to `https://<tunnel>/webhooks/github`.

### Dashboard
```bash
cd dashboard
npm install
cp .env.example .env.local
npm run dev
```

---

## Known limitations
- Background work uses FastAPI `BackgroundTasks`, which runs in the API process. If the process restarts mid-analysis, that run is lost and the commit stays "pending" on GitHub. The dashboard shows it as an error after 15 minutes, and a new push or reopening the PR starts it again. A durable queue (Redis + RQ/Celery, or SQS) is the next step at higher volume.
- The detectors are pattern based (regex plus indentation/bracket scoping), not full AST or data-flow analysis. They favour precision on common ORMs over complete coverage.
- The idempotency check is check-then-insert. Two webhook deliveries arriving at the same instant could both run. A unique index on `(installation_id, repo_name, pr_number, commit_sha)` would close that gap.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## License
MIT. See [LICENSE](LICENSE).
