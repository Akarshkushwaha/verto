import Link from 'next/link';
import { ShieldCheck, Zap, Database, GitPullRequest, CheckCircle, AlertTriangle, XCircle, Check } from 'lucide-react';
import { NavbarActions } from '@/components/NavbarActions';

export default function LandingPage() {
  return (
    <div className="min-h-screen font-sans relative">
      {/* ── Background Mesh ── */}
      <div className="mesh-bg">
        <div className="mesh-orb-1"></div>
        <div className="mesh-orb-2"></div>
        <div className="mesh-orb-3"></div>
      </div>

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white/40 backdrop-blur-md border-b border-white/50">
        <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <img src="/logo.png" alt="Verto Logo" className="w-7 h-7 drop-shadow-sm" />
            <span className="text-xl font-bold tracking-tight text-gray-900">Verto</span>
          </Link>

          {/* Center nav links */}
          <div className="hidden md:flex items-center gap-10">
            <Link href="/setup" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Setup</Link>
            <a href="#features" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Features</a>
            <a href="#pricing" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Pricing</a>
          </div>

          {/* Client component handles sign-in state & logout */}
          <NavbarActions />
        </nav>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-32 pb-24 text-center">
        <div className="max-w-5xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-md text-blue-700 text-xs font-bold mb-10 border border-white shadow-sm uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
            </span>
            Now in beta · Free to use
          </div>

          <h1 className="text-6xl md:text-[84px] font-extrabold text-gray-900 tracking-tighter leading-[1.05] mb-8 drop-shadow-sm">
            Stop bad deploys<br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">before they happen.</span>
          </h1>

          <p className="text-2xl text-gray-600 max-w-3xl mx-auto mb-14 leading-relaxed font-medium">
            Verto is an elegant, AI-powered pre-deployment engine. We run automated heuristic checks on every pull request to catch broken configs before they merge.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/dashboard" className="btn-primary px-10 py-4 text-lg">
              Get Started Free
            </Link>
            <a href="#setup" className="px-10 py-4 text-lg font-semibold text-gray-700 bg-white/50 backdrop-blur-md border border-white rounded-full hover:bg-white/80 hover:shadow-md transition-all">
              See how it works
            </a>
          </div>
          
          <div className="mt-20 pt-10 border-t border-gray-200/50">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-6">Trusted by innovative teams</p>
            <div className="flex items-center justify-center gap-10 opacity-60 grayscale">
              <span className="text-xl font-bold font-serif">N Notion</span>
              <span className="text-xl font-bold">▲ Vercel</span>
              <span className="text-xl font-bold">Figma</span>
              <span className="text-xl font-bold italic">Linear</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-32 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 relative z-10">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">Every check you need, automated.</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Plug in once. Verto runs before every merge — so your team ships with confidence.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {[
              { icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50', title: 'Env Validation', desc: 'Scans your codebase and .env.example to catch missing or leaked secrets before they hit production.' },
              { icon: Database, color: 'text-purple-600', bg: 'bg-purple-50', title: 'Migration Safety', desc: 'Detects destructive schema changes — column drops, missing indexes, table renames — and flags them for review.' },
              { icon: Zap, color: 'text-emerald-600', bg: 'bg-emerald-50', title: 'Performance Checks', desc: 'Catches N+1 query patterns and large bundle size increases that could silently degrade your app.' },
            ].map((f) => (
              <div key={f.title} className="glass-card p-10 flex flex-col items-start bg-white/40">
                <div className={`w-14 h-14 ${f.bg} rounded-2xl flex items-center justify-center mb-6 shadow-sm`}>
                  <f.icon className={`w-7 h-7 ${f.color}`} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{f.title}</h3>
                <p className="text-gray-600 leading-relaxed text-lg">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mock PR Check UI ── */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-6">
          <div className="glass-card overflow-hidden">
            <div className="flex items-center gap-4 px-8 py-6 border-b border-white/50 bg-white/40">
              <GitPullRequest className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <span className="text-lg font-bold text-gray-900 truncate">feat: migrate users table to UUID primary keys</span>
              <span className="ml-auto flex-shrink-0 text-sm px-3 py-1 rounded-full bg-amber-100/50 text-amber-700 font-bold border border-amber-200/50">3 issues</span>
            </div>
            <div className="p-8 space-y-4">
              {[
                { icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50/50', border: 'border-rose-100/50', label: 'Env Var Missing', desc: 'DATABASE_URL is referenced in code but absent from .env.example', badge: 'danger', badgeStyle: 'bg-rose-100 text-rose-700 border-rose-200' },
                { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-50/50', border: 'border-amber-100/50', label: 'Risky Migration', desc: 'ALTER TABLE users modifies primary key type — requires careful locking strategy.', badge: 'warning', badgeStyle: 'bg-amber-100 text-amber-700 border-amber-200' },
                { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50/50', border: 'border-emerald-100/50', label: 'No N+1 Queries Detected', desc: 'Scanned 12 files — no obvious ORM loop patterns found.', badge: 'safe', badgeStyle: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
              ].map((item) => (
                <div key={item.label} className={`flex gap-5 p-5 rounded-2xl border ${item.border} ${item.bg} bg-white/60 backdrop-blur-sm shadow-sm transition-transform hover:-translate-y-0.5`}>
                  <item.icon className={`w-6 h-6 mt-0.5 flex-shrink-0 ${item.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <span className="text-base font-bold text-gray-900">{item.label}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-md font-bold uppercase tracking-wider border ${item.badgeStyle}`}>{item.badge}</span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Setup / How It Works ── */}
      <section id="setup" className="py-32 scroll-mt-16">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">Set up in 2 minutes</h2>
          <p className="text-xl text-gray-600 mb-20 max-w-2xl mx-auto font-medium">Zero config. Install the GitHub App and Verto automatically reviews every pull request.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {[
              { step: '01', title: 'Install the GitHub App', desc: 'Connect Verto to your repository in two clicks — no YAML, no CI changes needed.' },
              { step: '02', title: 'Open a Pull Request', desc: "Every PR triggers Verto's AI engine, which runs all checks in parallel against your code." },
              { step: '03', title: 'Review & Ship', desc: 'Verto posts a structured summary directly on the PR. Safe to merge or needs fixes — instantly clear.' },
            ].map((step) => (
              <div key={step.step} className="glass-card p-10 relative overflow-hidden">
                <div className="absolute -right-4 -top-4 text-9xl font-black text-gray-900/5 select-none">{step.step}</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 relative z-10">{step.title}</h3>
                <p className="text-gray-600 text-lg leading-relaxed relative z-10">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-32 scroll-mt-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">Simple, transparent pricing</h2>
          <p className="text-xl text-gray-600 mb-16 max-w-2xl mx-auto font-medium">Verto is currently entirely free for open source and early adopters.</p>

          <div className="glass-card p-12 text-left flex flex-col md:flex-row gap-16 items-center">
            <div className="flex-1">
              <div className="mb-6">
                <span className="text-sm font-bold uppercase tracking-widest text-emerald-600 bg-emerald-100/50 px-4 py-1.5 rounded-full border border-emerald-200/50">Community</span>
              </div>
              <div className="mt-4 flex items-end gap-3 mb-6">
                <span className="text-7xl font-extrabold text-gray-900 tracking-tighter">$0</span>
                <span className="text-gray-500 mb-3 font-semibold text-lg">/ forever</span>
              </div>
              <p className="text-xl text-gray-600 font-medium">Everything you need to ship safely.</p>
            </div>

            <div className="flex-1 w-full border-t md:border-t-0 md:border-l border-gray-200/50 pt-10 md:pt-0 md:pl-16">
              <ul className="space-y-5 mb-10">
                {['Unlimited PR checks', 'AI-powered code review', 'Dashboard analytics', 'Available for personal accounts', 'Available for organizations'].map((f) => (
                  <li key={f} className="flex items-start gap-4 text-lg text-gray-700 font-medium">
                    <Check className="w-6 h-6 text-emerald-500 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="https://github.com/apps/verto-deploy-checker/installations/new" target="_blank" rel="noreferrer" className="w-full inline-block text-center px-8 py-5 bg-gray-900 text-white text-lg font-bold rounded-xl hover:bg-gray-800 transition-colors shadow-xl">
                Install on GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-200/50 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Verto Logo" className="w-6 h-6 opacity-60 grayscale drop-shadow-sm" />
            <span className="text-base font-bold text-gray-500 tracking-tight">Verto</span>
          </div>
          <p className="text-sm font-medium text-gray-400">© 2026 Verto · Built for modern development teams.</p>
          <div className="flex flex-wrap justify-center gap-8 text-sm font-semibold text-gray-500">
            <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</a>
            <Link href="/privacy" className="hover:text-gray-900 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-900 transition-colors">Terms</Link>
            <Link href="/sign-in" className="hover:text-gray-900 transition-colors">Log in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
