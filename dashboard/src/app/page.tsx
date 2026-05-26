import Link from 'next/link';
import { ArrowRight, ShieldCheck, Zap, Database, GitPullRequest, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { auth } from '@clerk/nextjs/server';

export default async function LandingPage() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <nav className="flex items-center justify-between px-6 py-3.5 max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-2 group">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-900">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
              <line x1="12" y1="22" x2="12" y2="15.5"></line>
              <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
              <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
              <line x1="12" y1="2" x2="12" y2="8.5"></line>
            </svg>
            <span className="text-lg font-bold tracking-tight text-gray-900">Verto</span>
          </Link>

          <div className="flex items-center gap-4">
            {userId ? (
              <Link href="/dashboard" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                  Log in
                </Link>
                <Link href="/sign-up" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                  Sign up free
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-white">
        {/* Dot grid background */}
        <div className="absolute inset-0 opacity-40" style={{backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)', backgroundSize: '28px 28px'}} />
        {/* Blue tint overlay */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-100/60 rounded-full blur-3xl" />

        <div className="relative max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-6 border border-blue-200 uppercase tracking-wider">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-600"></span>
            </span>
            Now in beta · Free to get started
          </div>

          <h1 className="text-5xl md:text-[72px] font-extrabold text-gray-900 tracking-tight leading-[1.05] mb-6">
            Stop bad deploys<br />
            <span className="text-blue-600">before they happen.</span>
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Verto is an AI-powered pre-deployment engine that runs automated heuristic checks on every pull request — catching broken configs, risky migrations, and performance issues in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={userId ? "/dashboard" : "/sign-up"}
              className="px-8 py-3.5 text-base font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 hover:shadow-blue-300 flex items-center gap-2"
            >
              Get started for free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/sign-in" className="px-8 py-3.5 text-base font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all">
              Log in
            </Link>
          </div>

          <p className="mt-4 text-sm text-gray-400">No credit card required · 2-minute setup</p>
        </div>
      </section>

      {/* ── Mock PR Check UI ── */}
      <section className="bg-gray-50 border-t border-gray-100 py-16">
        <div className="max-w-3xl mx-auto px-6">
          <p className="text-center text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8">What a Verto check looks like on your PR</p>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gray-50/60">
              <GitPullRequest className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-semibold text-gray-800">feat: migrate users table to UUID primary keys</span>
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium border border-amber-200">3 issues</span>
            </div>
            <div className="divide-y divide-gray-50 p-4 space-y-2">
              {[
                { icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', label: 'Env Var Missing', desc: 'DATABASE_URL is referenced in code but absent from .env.example', badge: 'danger', badgeStyle: 'bg-rose-100 text-rose-700 border-rose-200' },
                { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100', label: 'Risky Migration', desc: 'ALTER TABLE users modifies primary key type — requires downtime or careful locking strategy.', badge: 'warning', badgeStyle: 'bg-amber-100 text-amber-700 border-amber-200' },
                { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100', label: 'No N+1 Queries Detected', desc: 'Scanned 12 files — no obvious ORM loop patterns found.', badge: 'safe', badgeStyle: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
              ].map((item) => (
                <div key={item.label} className={`flex gap-4 p-3 rounded-xl border ${item.border} ${item.bg}`}>
                  <item.icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${item.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-gray-900">{item.label}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider border ${item.badgeStyle}`}>{item.badge}</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Social Proof ── */}
      <section className="bg-white border-t border-gray-100 py-10">
        <p className="text-center text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8">Built for engineering teams that care about reliability</p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 px-6 opacity-50 grayscale">
          {['Vercel', 'Railway', 'Supabase', 'PlanetScale', 'Render'].map((name) => (
            <span key={name} className="text-gray-700 font-bold text-lg tracking-tight">{name}</span>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="bg-gray-50 border-t border-gray-100 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">
              Every check you need, automated.
            </h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Verto plugs into your GitHub flow and runs before every merge, so your team ships with confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                color: 'text-emerald-600',
                bg: 'bg-emerald-50',
                border: 'border-emerald-200',
                title: 'Env Validation',
                desc: 'Scans your codebase and .env.example to catch missing or leaked secrets before they hit production.'
              },
              {
                icon: Database,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
                border: 'border-blue-200',
                title: 'Migration Safety',
                desc: 'Detects destructive schema changes — column drops, missing indexes, table renames — and flags them for review.'
              },
              {
                icon: Zap,
                color: 'text-amber-600',
                bg: 'bg-amber-50',
                border: 'border-amber-200',
                title: 'Performance Checks',
                desc: 'Catches N+1 query patterns and large bundle size increases that could silently degrade your app.'
              },
            ].map((f) => (
              <div key={f.title} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${f.bg} border ${f.border} rounded-xl flex items-center justify-center mb-6`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-white border-t border-gray-100 py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">How it works</h2>
          <p className="text-gray-500 text-lg mb-16 max-w-xl mx-auto">Zero config. Install the GitHub app, and Verto automatically reviews every pull request.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {[
              { step: '01', title: 'Install the GitHub App', desc: 'Connect Verto to your repository in two clicks — no YAML, no CI changes needed.' },
              { step: '02', title: 'Open a Pull Request', desc: 'Every PR triggers Verto\'s AI engine, which runs all checks in parallel against your code.' },
              { step: '03', title: 'Review & Ship', desc: 'Verto posts a structured summary directly on the PR. Your team gets instant context — safe to merge or needs fixes.' },
            ].map((step) => (
              <div key={step.step} className="relative">
                <div className="text-6xl font-black text-gray-100 leading-none mb-3">{step.step}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="bg-blue-600 py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold text-white tracking-tight mb-4">
            Start shipping with confidence today.
          </h2>
          <p className="text-blue-100 text-lg mb-8">
            Get up and running in under 2 minutes. Free forever for solo developers.
          </p>
          <Link
            href={userId ? "/dashboard" : "/sign-up"}
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 font-bold text-base rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
          >
            Get started for free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-white border-t border-gray-100 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-gray-500">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
              <line x1="12" y1="22" x2="12" y2="15.5"></line>
              <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
              <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
              <line x1="12" y1="2" x2="12" y2="8.5"></line>
            </svg>
            <span className="text-sm font-semibold text-gray-500">Verto</span>
          </div>
          <p className="text-sm text-gray-400">© 2026 Verto. The missing step between canary and production.</p>
          <div className="flex gap-6 text-sm text-gray-400">
            <Link href="/sign-in" className="hover:text-gray-700 transition-colors">Log in</Link>
            <Link href="/sign-up" className="hover:text-gray-700 transition-colors">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
