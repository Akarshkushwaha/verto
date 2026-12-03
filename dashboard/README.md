# Verto dashboard

Next.js (App Router) + Tailwind + Clerk frontend for Verto: landing page, deploy history, settings (integrations, check toggles, custom rules, incident memory) and GitHub App setup flow.

```bash
npm install
cp .env.example .env.local   # Clerk keys + NEXT_PUBLIC_API_URL
npm run dev                  # http://localhost:3000
npm run build                # type-checks and builds
```

All data comes from the FastAPI backend in `../backend` (see the root README). Route protection lives in `src/proxy.ts` (Clerk middleware).
