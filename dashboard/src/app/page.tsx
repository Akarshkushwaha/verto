import Link from 'next/link';
import { ArrowRight, ShieldCheck, Zap, Database, GitPullRequest, CheckCircle, AlertTriangle, XCircle, Check } from 'lucide-react';
import { NavbarActions } from '@/components/NavbarActions';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans">

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <nav className="flex items-center justify-between px-6 py-3.5 max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-900">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
              <line x1="12" y1="22" x2="12" y2="15.5"></line>
              <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
              <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
              <line x1="12" y1="2" x2="12" y2="8.5"></line>
            </svg>
            <span className="text-lg font-bold tracking-tight text-gray-900">Verto</span>
          </Link>

          {/* Center nav links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/setup" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Setup</Link>
            <a href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Features</a>
            <a href="#pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Pricing</a>
          </div>

          {/* Client component handles sign-in state & logout */}
          <NavbarActions />
        </nav>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-white">
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-40" style={{backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)', backgroundSize: '28px 28px'}} />
        {/* Soft blue glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 pt-28 pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-8 border border-blue-200 uppercase tracking-wider">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-600"></span>
            </span>
            Now in beta · Free to get started
          </div>

          <h1 className="text-5xl md:text-[70px] font-extrabold text-gray-900 tracking-tight leading-[1.08] mb-6">
            Stop bad deploys<br />
            <span className="text-blue-600">before they happen.</span>
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Verto is an AI-powered pre-deployment engine that runs automated heuristic checks on every pull request — catching broken configs, risky migrations, and performance issues in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="https://github.com/apps/verto-deploy-checker/installations/new" target="_blank" rel="noreferrer" className="px-8 py-3.5 text-base font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2">
              Get started for free <ArrowRight className="w-4 h-4" />
            </a>
            <Link href="/setup" className="px-8 py-3.5 text-base font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all">
              See how it works
            </Link>
          </div>
          <p className="mt-5 text-sm text-gray-400">No credit card required · 2-minute setup</p>
        </div>
      </section>

      {/* ── Mock PR Check UI ── */}
      <section className="bg-gray-50 border-t border-gray-100 py-16">
        <div className="max-w-3xl mx-auto px-6">
          <p className="text-center text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8">What Verto posts on your GitHub PR</p>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gray-50/60">
              <GitPullRequest className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span className="text-sm font-semibold text-gray-800 truncate">feat: migrate users table to UUID primary keys</span>
              <span className="ml-auto flex-shrink-0 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium border border-amber-200">3 issues</span>
            </div>
            <div className="p-4 space-y-2">
              {[
                { icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', label: 'Env Var Missing', desc: 'DATABASE_URL is referenced in code but absent from .env.example', badge: 'danger', badgeStyle: 'bg-rose-100 text-rose-700 border-rose-200' },
                { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100', label: 'Risky Migration', desc: 'ALTER TABLE users modifies primary key type — requires careful locking strategy.', badge: 'warning', badgeStyle: 'bg-amber-100 text-amber-700 border-amber-200' },
                { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100', label: 'No N+1 Queries Detected', desc: 'Scanned 12 files — no obvious ORM loop patterns found.', badge: 'safe', badgeStyle: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
              ].map((item) => (
                <div key={item.label} className={`flex gap-4 p-3 rounded-xl border ${item.border} ${item.bg}`}>
                  <item.icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${item.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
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

      {/* ── Features ── */}
      <section id="features" className="bg-white border-t border-gray-100 py-24 scroll-mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">Every check you need, automated.</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Plug in once. Verto runs before every merge — so your team ships with confidence.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', title: 'Env Validation', desc: 'Scans your codebase and .env.example to catch missing or leaked secrets before they hit production.' },
              { icon: Database, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', title: 'Migration Safety', desc: 'Detects destructive schema changes — column drops, missing indexes, table renames — and flags them for review.' },
              { icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', title: 'Performance Checks', desc: 'Catches N+1 query patterns and large bundle size increases that could silently degrade your app.' },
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

      {/* ── Setup / How It Works ── */}
      <section id="setup" className="bg-gray-50 border-t border-gray-100 py-24 scroll-mt-16">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">Set up in 2 minutes</h2>
          <p className="text-gray-500 text-lg mb-16 max-w-xl mx-auto">Zero config. Install the GitHub App and Verto automatically reviews every pull request.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {[
              { step: '01', title: 'Install the GitHub App', desc: 'Connect Verto to your repository in two clicks — no YAML, no CI changes needed.' },
              { step: '02', title: 'Open a Pull Request', desc: "Every PR triggers Verto's AI engine, which runs all checks in parallel against your code." },
              { step: '03', title: 'Review & Ship', desc: 'Verto posts a structured summary directly on the PR. Safe to merge or needs fixes — instantly clear.' },
            ].map((step) => (
              <div key={step.step} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-5xl font-black text-gray-100 leading-none mb-4">{step.step}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <a href="https://github.com/apps/verto-deploy-checker/installations/new" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
              Get started free <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="bg-white border-t border-gray-100 py-24 scroll-mt-16">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">Simple, transparent pricing</h2>
          <p className="text-gray-500 text-lg mb-16 max-w-xl mx-auto">Pay only for what you use. No hidden fees, cancel anytime.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* Starter */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 flex flex-col">
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Starter</span>
                <div className="mt-3 flex items-end gap-1">
                  <span className="text-5xl font-extrabold text-gray-900">$18</span>
                  <span className="text-gray-500 mb-1.5">/ month</span>
                </div>
                <p className="text-gray-500 text-sm mt-2">Perfect for solo devs and small teams.</p>
              </div>
              <ul className="space-y-3 flex-1 mb-8">
                {['100 PR checks / month', 'Env variable validation', 'DB migration safety', 'N+1 query detection', 'GitHub PR comments', 'Email support'].map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="https://github.com/apps/verto-deploy-checker/installations/new" target="_blank" rel="noreferrer" className="w-full text-center px-4 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors text-sm">
                Get started
              </a>
            </div>

            {/* Pro */}
            <div className="bg-blue-600 rounded-2xl shadow-xl shadow-blue-200 p-8 flex flex-col relative">
              <div className="absolute top-4 right-4 px-2.5 py-0.5 bg-white/20 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">Most Popular</div>
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-200">Pro</span>
                <div className="mt-3 flex items-end gap-1">
                  <span className="text-5xl font-extrabold text-white">$39</span>
                  <span className="text-blue-200 mb-1.5">/ month</span>
                </div>
                <p className="text-blue-100 text-sm mt-2">For growing teams shipping fast.</p>
              </div>
              <ul className="space-y-3 flex-1 mb-8">
                {['500 PR checks / month', 'Everything in Starter', 'Slack & Discord alerts', 'Priority check queue', 'Dashboard analytics', 'Priority email support'].map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-white">
                    <Check className="w-4 h-4 text-blue-200 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="https://github.com/apps/verto-deploy-checker/installations/new" target="_blank" rel="noreferrer" className="w-full text-center px-4 py-3 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-colors text-sm shadow-sm">
                Start free trial
              </a>
            </div>

            {/* Enterprise */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 flex flex-col">
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Enterprise</span>
                <div className="mt-3 flex items-end gap-1">
                  <span className="text-5xl font-extrabold text-gray-900">Custom</span>
                </div>
                <p className="text-gray-500 text-sm mt-2">Tailored for large engineering orgs.</p>
              </div>
              <ul className="space-y-3 flex-1 mb-8">
                {['Unlimited PR checks', 'Everything in Pro', 'SSO / SAML auth', 'Custom check rules', 'Dedicated support', 'SLA guarantees'].map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="mailto:hello@verto.dev" className="w-full text-center px-4 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors text-sm">
                Contact us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="bg-blue-600 py-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-extrabold text-white tracking-tight mb-4">Start shipping with confidence today.</h2>
          <p className="text-blue-100 text-lg mb-8">Get up and running in under 2 minutes. Free to start.</p>
          <a href="https://github.com/apps/verto-deploy-checker/installations/new" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 font-bold text-base rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
            Get started for free <ArrowRight className="w-4 h-4" />
          </a>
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
          <p className="text-sm text-gray-400">© 2026 Verto · The missing step between canary and production.</p>
          <div className="flex gap-6 text-sm text-gray-400">
            <a href="#features" className="hover:text-gray-700 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-gray-700 transition-colors">Pricing</a>
            <Link href="/sign-in" className="hover:text-gray-700 transition-colors">Log in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
