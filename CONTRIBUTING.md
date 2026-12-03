# Contributing to Verto

Thank you for your interest in contributing to **Verto**! We welcome contributions from the open-source community to make deployment safety better for everyone.

## Table of Contents
1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Branching Strategy](#branching-strategy)
4. [Commit Messages](#commit-messages)
5. [Pull Request Process](#pull-request-process)
6. [Local Development](#local-development)

## Code of Conduct
This project and everyone participating in it is governed by the [Verto Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started
1. **Fork** the repository on GitHub.
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/verto.git
   cd verto
   ```
3. **Set up upstream remote** to keep your fork up to date:
   ```bash
   git remote add upstream https://github.com/Akarshkushwaha/verto.git
   ```

## Branching Strategy
- `main` is our stable branch.
- Create a new branch for your feature or bugfix from `main`:
  ```bash
  git checkout -b feature/your-feature-name
  ```
  or
  ```bash
  git checkout -b fix/your-bugfix-name
  ```

## Commit Messages
We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification for our commit messages. This helps us auto-generate changelogs.

Format:
```
<type>(<scope>): <subject>
```
Example:
```
feat(dashboard): add custom rule builder UI
fix(backend): resolve neon db connection timeout
docs(readme): update getting started instructions
```

## Pull Request Process
1. Ensure your code passes all linting and tests locally.
2. Push your branch to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
3. Open a Pull Request against the `main` branch of the `Akarshkushwaha/verto` repository.
4. Provide a clear description of the problem you are solving and your solution.
5. Wait for a maintainer to review your PR. Verto also runs its own checks on it.

## Local Development

Verto consists of a **FastAPI backend** and a **Next.js dashboard**.

### Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
alembic upgrade head
uvicorn main:app --reload
pytest   # run before opening a PR
```

### Frontend (Next.js)
```bash
cd dashboard
npm install
cp .env.example .env.local
npm run dev
```

We look forward to your contributions!
