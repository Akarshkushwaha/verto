import Link from 'next/link';
import { ShieldCheck, Zap, Database, GitPullRequest, CheckCircle, AlertTriangle, XCircle, Check, Sparkles, LayoutDashboard, Terminal } from 'lucide-react';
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
            <a href="#ai" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">AI Engine</a>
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
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-6">Built for innovative teams</p>
            <div className="flex items-center justify-center gap-10 opacity-60 grayscale">
              <span className="text-xl font-bold font-serif">N Notion</span>
              <span className="text-xl font-bold">▲ Vercel</span>
              <span className="text-xl font-bold">Figma</span>
              <span className="text-xl font-bold italic">Linear</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Mock PR Check UI ── */}
      <section className="pb-24">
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

      {/* ── Features: The Heuristic Engine ── */}
      <section id="features" className="py-32 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 relative z-10">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">Complete Deployment Confidence</h2>
            <p className="text-gray-500 text-xl max-w-2xl mx-auto">Verto statically analyzes your codebase to find critical infrastructure and configuration flaws before they crash production.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
            {[
              { icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50', title: 'Env Validation', desc: 'Scans your codebase to find referenced environment variables, then verifies they exist in your .env.example file.' },
              { icon: Database, color: 'text-purple-600', bg: 'bg-purple-50', title: 'Migration Safety', desc: 'Detects destructive schema changes like column drops or missing indexes and flags them for DBA review.' },
              { icon: Zap, color: 'text-emerald-600', bg: 'bg-emerald-50', title: 'Performance Profiling', desc: 'Analyzes ORM usage patterns to catch hidden N+1 queries that could silently degrade performance.' },
              { icon: Sparkles, color: 'text-indigo-600', bg: 'bg-indigo-50', title: 'Agentic Auto-Fixes', desc: 'When Verto finds a problem, our AI engine generates the exact code fix as a clickable suggestion.' },
              { icon: GitPullRequest, color: 'text-rose-600', bg: 'bg-rose-50', title: 'Automated PR Summaries', desc: 'Provides a comprehensive summary and confidence score for every pull request.' },
            ].map((f, i) => (
              <div key={f.title} className={`glass-card p-10 flex flex-col items-start bg-white/40 ${i === 0 ? 'lg:col-span-2 lg:flex-row lg:items-center lg:gap-10' : ''}`}>
                <div className={`w-16 h-16 ${f.bg} rounded-2xl flex items-center justify-center mb-6 shadow-sm flex-shrink-0 lg:mb-0`}>
                  <f.icon className={`w-8 h-8 ${f.color}`} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{f.title}</h3>
                  <p className="text-gray-600 leading-relaxed text-lg">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features: AI Magic ── */}
      <section id="ai" className="py-32 scroll-mt-16 bg-white/30 border-y border-white/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-700 text-xs font-bold mb-6 border border-purple-200 shadow-sm uppercase tracking-widest">
                <Sparkles className="w-4 h-4" /> Powered by State-of-the-Art AI
              </div>
              <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">Agentic Auto-Fixes</h2>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Verto doesn't just point out problems. When it finds an issue, our advanced AI engine analyzes the diff and generates the exact code fix.
              </p>
              <ul className="space-y-4 mb-10">
                <li className="flex items-start gap-4 text-lg text-gray-700 font-medium">
                  <Check className="w-6 h-6 text-emerald-500 flex-shrink-0" /> Generates clickable "Commit suggestions" in GitHub.
                </li>
                <li className="flex items-start gap-4 text-lg text-gray-700 font-medium">
                  <Check className="w-6 h-6 text-emerald-500 flex-shrink-0" /> Provides a comprehensive PR summary with a Confidence Score.
                </li>
              </ul>
              <Link href="/setup" className="btn-primary px-8 py-4 text-lg inline-flex items-center gap-2">
                Install on GitHub <GitPullRequest className="w-5 h-5" />
              </Link>
            </div>
            <div className="lg:w-1/2 w-full">
              <div className="glass-card p-6 overflow-hidden">
                <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-4">
                  <Terminal className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-mono text-gray-500">github_bot.py</span>
                </div>
                <div className="bg-gray-900 rounded-xl p-6 text-sm font-mono leading-relaxed overflow-x-auto shadow-inner border border-gray-800">
                  <span className="text-purple-400">await</span> <span className="text-blue-400">pr</span>.<span className="text-yellow-200">create_review_comment</span>(<br/>
                  &nbsp;&nbsp;<span className="text-orange-300">body</span>=<span className="text-green-300">"```suggestion\n"</span> + <span className="text-blue-200">autofix_code</span> + <span className="text-green-300">"\n```"</span>,<br/>
                  &nbsp;&nbsp;<span className="text-orange-300">commit_id</span>=<span className="text-blue-200">latest_commit</span>,<br/>
                  &nbsp;&nbsp;<span className="text-orange-300">path</span>=<span className="text-blue-200">file.filename</span>,<br/>
                  &nbsp;&nbsp;<span className="text-orange-300">line</span>=<span className="text-blue-200">error_line</span><br/>
                  )
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features: Dashboard ── */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mb-8 border border-blue-100 shadow-sm">
            <LayoutDashboard className="w-8 h-8" />
          </div>
          <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">Full-Stack Analytics Dashboard</h2>
          <p className="text-xl text-gray-600 mb-16 max-w-3xl mx-auto font-medium">
            View the history, metrics, and details of every PR check across your entire organization in one secure, beautiful Next.js dashboard.
          </p>
          <div className="glass-card p-2 mx-auto max-w-5xl bg-white/20">
            {/* Realistic dashboard mockup */}
            <div className="rounded-xl overflow-hidden bg-gray-900 shadow-2xl border border-gray-800 flex flex-col text-left">
              {/* Fake Browser Header */}
              <div className="h-12 bg-gray-950 border-b border-gray-800 flex items-center justify-between px-4">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                </div>
                <div className="text-xs text-gray-500 font-mono bg-gray-900 px-4 py-1 rounded-md border border-gray-800">verto.dev/dashboard</div>
                <div className="w-12"></div> {/* spacer */}
              </div>
              
              {/* Dashboard Body */}
              <div className="p-6 grid grid-cols-4 gap-6 bg-gray-900">
                {/* Sidebar */}
                <div className="col-span-1 border-r border-gray-800 pr-4 space-y-4 hidden md:block">
                  <div className="flex items-center gap-3 text-gray-300 text-sm font-medium bg-gray-800 px-3 py-2 rounded-lg"><LayoutDashboard className="w-4 h-4 text-blue-400"/> Overview</div>
                  <div className="flex items-center gap-3 text-gray-500 text-sm font-medium px-3 py-2 hover:text-gray-300"><GitPullRequest className="w-4 h-4"/> Pull Requests</div>
                  <div className="flex items-center gap-3 text-gray-500 text-sm font-medium px-3 py-2 hover:text-gray-300"><ShieldCheck className="w-4 h-4"/> Security</div>
                  <div className="flex items-center gap-3 text-gray-500 text-sm font-medium px-3 py-2 hover:text-gray-300"><Zap className="w-4 h-4"/> Performance</div>
                </div>
                
                {/* Main Content */}
                <div className="col-span-4 md:col-span-3 space-y-6">
                  {/* Top Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-800/40 border border-gray-700/50 p-5 rounded-xl">
                      <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Total Checks</div>
                      <div className="text-3xl font-extrabold text-white">12,403</div>
                    </div>
                    <div className="bg-gray-800/40 border border-gray-700/50 p-5 rounded-xl">
                      <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Blocked PRs</div>
                      <div className="text-3xl font-extrabold text-rose-400">42</div>
                    </div>
                    <div className="bg-gray-800/40 border border-gray-700/50 p-5 rounded-xl">
                      <div className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Safe Rate</div>
                      <div className="text-3xl font-extrabold text-emerald-400">99.6%</div>
                    </div>
                  </div>
                  
                  {/* Recent Activity */}
                  <div className="bg-gray-800/40 border border-gray-700/50 rounded-xl p-6">
                    <div className="text-white font-bold mb-4">Recent Activity</div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm border-b border-gray-700/50 pb-3">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                          <div>
                            <div className="text-gray-200 font-medium">Update migration script</div>
                            <div className="text-gray-500 text-xs">#402 · 2 minutes ago</div>
                          </div>
                        </div>
                        <span className="text-emerald-400 font-bold bg-emerald-400/10 border border-emerald-400/20 px-2 py-1 rounded text-xs uppercase tracking-wider">Passed</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm border-b border-gray-700/50 pb-3">
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="w-5 h-5 text-rose-400" />
                          <div>
                            <div className="text-gray-200 font-medium">Drop users table</div>
                            <div className="text-gray-500 text-xs">#401 · 15 minutes ago</div>
                          </div>
                        </div>
                        <span className="text-rose-400 font-bold bg-rose-400/10 border border-rose-400/20 px-2 py-1 rounded text-xs uppercase tracking-wider">Blocked</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                          <div>
                            <div className="text-gray-200 font-medium">Add Stripe webhook endpoint</div>
                            <div className="text-gray-500 text-xs">#400 · 1 hour ago</div>
                          </div>
                        </div>
                        <span className="text-emerald-400 font-bold bg-emerald-400/10 border border-emerald-400/20 px-2 py-1 rounded text-xs uppercase tracking-wider">Passed</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-32 scroll-mt-16 bg-white/30 border-t border-white/50">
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
            <a href="#ai" className="hover:text-gray-900 transition-colors">AI Engine</a>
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
