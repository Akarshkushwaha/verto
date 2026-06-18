import Link from 'next/link';
import { ShieldCheck, Zap, Database, GitPullRequest, CheckCircle, AlertTriangle, XCircle, Check, Sparkles, LayoutDashboard, Terminal, ArrowRight, Clock, Activity, TrendingUp, BarChart3, Search } from 'lucide-react';
import { NavbarActions } from '@/components/NavbarActions';

const GithubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className}>
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
  </svg>
);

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

          <div className="hidden md:flex items-center gap-10">
            <a href="#problem" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Why Verto?</a>
            <a href="#how-it-works" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">How it Works</a>
            <a href="#features" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Features</a>
            <a href="#pricing" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">Pricing</a>
          </div>

          <NavbarActions />
        </nav>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-32 pb-24 text-center min-h-[700px] flex flex-col justify-center">
        
        {/* Left Side: Faded IDE Panel */}
        <div 
          className="hidden xl:block absolute left-0 top-0 bottom-0 w-[450px] pointer-events-none opacity-40 select-none"
          style={{ WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)', maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)' }}
        >
          <div className="h-full w-full bg-slate-900 border-r border-slate-800 p-8 font-mono text-[13px] overflow-hidden text-left shadow-2xl">
            <div className="flex gap-2 mb-8">
              <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            </div>
            
            <div className="space-y-4 text-slate-400">
              <div className="animate-pulse"><span className="text-purple-400">import</span> {'{'} <span className="text-blue-400">PrismaClient</span> {'}'} <span className="text-purple-400">from</span> <span className="text-emerald-400">'@prisma/client'</span>;</div>
              <div className="mb-6"><span className="text-purple-400">const</span> prisma = <span className="text-purple-400">new</span> <span className="text-blue-400">PrismaClient</span>();</div>
              
              <div className="text-slate-500 italic mt-8">// Verto: N+1 Query Detected</div>
              <div><span className="text-purple-400">const</span> users = <span className="text-purple-400">await</span> prisma.user.<span className="text-blue-400">findMany</span>();</div>
              <div><span className="text-purple-400">for</span> (<span className="text-purple-400">const</span> user <span className="text-purple-400">of</span> users) {'{'}</div>
              <div className="pl-6 border-l border-rose-500/30 bg-rose-500/10 py-1">
                <span className="text-purple-400">const</span> posts = <span className="text-purple-400">await</span> prisma.post.<span className="text-blue-400">findMany</span>({'{'}
                <div className="pl-4">where: {'{'} authorId: user.id {'}'}</div>
                {'}'});
              </div>
              <div>{'}'}</div>

              <div className="text-slate-500 italic mt-8">// Verto: Destructive Migration</div>
              <div><span className="text-purple-400">ALTER TABLE</span> <span className="text-emerald-400">"users"</span></div>
              <div className="border-l border-rose-500/30 bg-rose-500/10 py-1 pl-6">
                <span className="text-rose-400 font-bold">DROP COLUMN</span> <span className="text-emerald-400">"email"</span>;
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Faded CI/CD Pipeline Panel */}
        <div 
          className="hidden xl:block absolute right-0 top-0 bottom-0 w-[450px] pointer-events-none opacity-40 select-none"
          style={{ WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)', maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)' }}
        >
          <div className="h-full w-full bg-white border-l border-slate-200 p-8 overflow-hidden text-left shadow-2xl">
            <h3 className="font-bold text-slate-900 mb-10 flex items-center gap-2 text-lg">
              <Activity className="w-5 h-5 text-blue-600" /> Verto Pipeline
            </h3>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:bg-slate-100">
              
              <div className="relative flex items-center gap-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 border-2 border-white shadow-sm z-10">
                  <Check className="w-5 h-5" />
                </div>
                <div className="flex-1 p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="font-bold text-slate-900 mb-1">Environment Variables</div>
                  <div className="text-slate-500 text-sm">All 24 secrets mapped and verified.</div>
                </div>
              </div>

              <div className="relative flex items-center gap-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 border-2 border-white shadow-sm z-10">
                  <Check className="w-5 h-5" />
                </div>
                <div className="flex-1 p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="font-bold text-slate-900 mb-1">Database Migrations</div>
                  <div className="text-slate-500 text-sm">Safe. No column drops detected.</div>
                </div>
              </div>

              <div className="relative flex items-center gap-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-rose-100 text-rose-600 border-2 border-white shadow-sm z-10 animate-pulse">
                  <XCircle className="w-5 h-5" />
                </div>
                <div className="flex-1 p-4 rounded-xl border border-rose-200 bg-rose-50 shadow-sm">
                  <div className="font-bold text-rose-900 mb-1">Performance Profiling</div>
                  <div className="text-rose-600 text-sm font-medium">N+1 query found in users.ts</div>
                </div>
              </div>

              <div className="relative flex items-center gap-6 opacity-50">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-400 border-2 border-white shadow-sm z-10">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="flex-1 p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="font-bold text-slate-500 mb-1">Auto-Fix Generation</div>
                  <div className="text-slate-400 text-sm">Waiting for profiling...</div>
                </div>
              </div>

            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-md text-blue-700 text-xs font-bold mb-10 border border-white shadow-sm uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
            </span>
            The Safety Net for Modern Teams
          </div>

          <h1 className="text-6xl md:text-[84px] font-extrabold text-gray-900 tracking-tighter leading-[1.05] mb-8 drop-shadow-sm">
            Deploy with <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">zero hesitation.</span>
          </h1>

          <p className="text-2xl text-gray-600 max-w-3xl mx-auto mb-14 leading-relaxed font-medium">
            Verto catches broken environment variables, destructive database migrations, and hidden N+1 queries automatically on every pull request.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/setup" className="btn-primary px-10 py-4 text-lg inline-flex items-center gap-2">
              <GithubIcon className="w-5 h-5" /> Install on GitHub
            </Link>
            <a href="#how-it-works" className="px-10 py-4 text-lg font-semibold text-gray-700 bg-white/50 backdrop-blur-md border border-white rounded-full hover:bg-white/80 hover:shadow-md transition-all">
              See how it works
            </a>
          </div>
          
          <div className="mt-20 pt-10 border-t border-gray-200/50">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-6">Trusted by innovative engineering teams</p>
            <div className="flex items-center justify-center gap-10 opacity-60 grayscale">
              <span className="text-xl font-bold font-serif">N Notion</span>
              <span className="text-xl font-bold">▲ Vercel</span>
              <span className="text-xl font-bold">Figma</span>
              <span className="text-xl font-bold italic">Linear</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── The Problem ── */}
      <section id="problem" className="py-24 bg-white/40 border-y border-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="lg:w-1/2">
              <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-6">Deployments shouldn't be terrifying.</h2>
              <p className="text-xl text-gray-600 mb-6 leading-relaxed">
                You write unit tests for your code, but what about the infrastructure? A single missing environment variable or a dropped database column in a migration script can completely take down production.
              </p>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Manual code reviews are great for business logic, but humans notoriously miss hidden N+1 queries and tricky database locks. Verto acts as a tireless, automated reviewer specifically designed to catch these structural application flaws.
              </p>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4 text-lg font-bold text-rose-600 bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                  <XCircle className="w-6 h-6 shrink-0" /> Protects against missing .env variables
                </div>
                <div className="flex items-center gap-4 text-lg font-bold text-amber-600 bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                  <AlertTriangle className="w-6 h-6 shrink-0" /> Prevents destructive database changes
                </div>
              </div>
            </div>
            <div className="lg:w-1/2 w-full">
              {/* Mock PR Graphic */}
              <div className="glass-card overflow-hidden shadow-2xl border-white">
                <div className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 bg-white/80">
                  <GitPullRequest className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-mono text-gray-600">github.com/org/repo/pull/402</span>
                </div>
                <div className="p-8 bg-white/50 space-y-4">
                  <div className="flex gap-4 p-4 rounded-xl border border-rose-200 bg-rose-50/80 shadow-sm">
                    <XCircle className="w-6 h-6 mt-0.5 text-rose-500 shrink-0" />
                    <div>
                      <div className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                        Missing Environment Variable <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">Failed</span>
                      </div>
                      <p className="text-sm text-gray-700">The variable `STRIPE_SECRET_KEY` is referenced in `src/payments.ts` but is missing from `.env.example`. This will cause the deployment to crash.</p>
                    </div>
                  </div>
                  <div className="flex gap-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50/80 shadow-sm opacity-60">
                    <CheckCircle className="w-6 h-6 mt-0.5 text-emerald-500 shrink-0" />
                    <div>
                      <div className="font-bold text-gray-900 mb-1">Database Migrations</div>
                      <p className="text-sm text-gray-700">No destructive operations found in migrations.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">How Verto Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Three simple steps to deployment peace of mind.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="relative text-center">
              <div className="w-20 h-20 mx-auto bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-blue-200">
                <GithubIcon className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">1. Connect GitHub</h3>
              <p className="text-gray-600 text-lg">Install the Verto GitHub app on your repositories in just two clicks. No code changes required.</p>
              <ArrowRight className="hidden md:block absolute top-10 -right-6 w-6 h-6 text-gray-300" />
            </div>
            <div className="relative text-center">
              <div className="w-20 h-20 mx-auto bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-purple-200">
                <Search className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">2. Verto Analyzes</h3>
              <p className="text-gray-600 text-lg">On every pull request, Verto statically analyzes your codebase, migrations, and ORM patterns.</p>
              <ArrowRight className="hidden md:block absolute top-10 -right-6 w-6 h-6 text-gray-300" />
            </div>
            <div className="text-center">
              <div className="w-20 h-20 mx-auto bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-emerald-200">
                <Sparkles className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">3. Instant Feedback</h3>
              <p className="text-gray-600 text-lg">Verto comments directly on your PR with a safety summary and actionable AI-generated fixes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" className="py-32 bg-gray-50/50 border-y border-gray-200/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">The Heuristic Engine</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Everything Verto checks for automatically on every commit.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: ShieldCheck, color: 'text-blue-600', bg: 'bg-blue-50', title: 'Env Validation', desc: 'Verifies all referenced environment variables exist in your .env.example file.' },
              { icon: Database, color: 'text-indigo-600', bg: 'bg-indigo-50', title: 'Migration Safety', desc: 'Detects destructive schema changes like column drops or missing indexes.' },
              { icon: Zap, color: 'text-violet-600', bg: 'bg-violet-50', title: 'Performance Profiling', desc: 'Analyzes ORM usage patterns to catch hidden N+1 queries that degrade performance.' },
              { icon: Sparkles, color: 'text-purple-600', bg: 'bg-purple-50', title: 'Agentic Auto-Fixes', desc: 'Our advanced AI engine generates the exact code fix as a clickable suggestion.' },
              { icon: GitPullRequest, color: 'text-fuchsia-600', bg: 'bg-fuchsia-50', title: 'Automated PR Summaries', desc: 'Provides a comprehensive summary and confidence score for every pull request.' },
            ].map((f, i) => (
              <div key={f.title} className={`bg-white border border-gray-100 shadow-sm p-8 rounded-3xl flex flex-col items-start ${i === 0 ? 'lg:col-span-2 lg:flex-row lg:items-center lg:gap-8' : ''}`}>
                <div className={`w-16 h-16 ${f.bg} rounded-2xl flex items-center justify-center mb-6 shadow-sm shrink-0 lg:mb-0`}>
                  <f.icon className={`w-8 h-8 ${f.color}`} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features: Dashboard Mockup ── */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mb-8 border border-blue-100 shadow-sm">
            <LayoutDashboard className="w-8 h-8" />
          </div>
          <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">Full-Stack Analytics Dashboard</h2>
          <p className="text-xl text-gray-600 mb-16 max-w-3xl mx-auto font-medium">
            View the history, metrics, and details of every PR check across your entire organization in one secure, beautiful Next.js dashboard.
          </p>
          
          <div className="glass-card p-2 mx-auto max-w-6xl bg-white/40">
            {/* Realistic Light Mode Dashboard Mockup */}
            <div className="rounded-xl overflow-hidden bg-white shadow-2xl border border-gray-200 flex flex-col text-left">
              {/* Fake Browser Header */}
              <div className="h-12 bg-gray-50 border-b border-gray-200 flex items-center px-4 gap-4">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                </div>
                <div className="flex-1 max-w-xl mx-auto">
                  <div className="bg-white border border-gray-200 rounded-md text-center text-xs text-gray-500 font-mono py-1">verto.dev/dashboard</div>
                </div>
              </div>
              
              {/* Dashboard Body */}
              <div className="flex bg-[#f9fafb]">
                {/* Sidebar */}
                <div className="w-64 border-r border-gray-200 bg-white p-6 hidden md:block shrink-0">
                  <div className="flex items-center gap-3 mb-10">
                    <div className="w-8 h-8 bg-gray-900 rounded-md flex items-center justify-center text-white font-bold">V</div>
                    <span className="font-bold text-gray-900">Verto</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-blue-600 text-sm font-bold bg-blue-50 px-3 py-2.5 rounded-lg"><LayoutDashboard className="w-4 h-4"/> Dashboard</div>
                    <div className="flex items-center gap-3 text-gray-500 text-sm font-medium px-3 py-2.5"><Clock className="w-4 h-4"/> Deploy History</div>
                    <div className="flex items-center gap-3 text-gray-500 text-sm font-medium px-3 py-2.5"><ShieldCheck className="w-4 h-4"/> Team Settings</div>
                  </div>
                </div>
                
                {/* Main Content */}
                <div className="flex-1 p-8 space-y-8">
                  {/* Header */}
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Welcome back, Akarsh 👋</h2>
                      <p className="text-gray-500 text-sm mt-1">Here's what's happening across your repositories.</p>
                    </div>
                    <div className="px-4 py-2 border border-gray-200 bg-white rounded-full text-sm font-medium text-gray-700 flex items-center gap-2 shadow-sm">
                      <Clock className="w-4 h-4" /> View Full History
                    </div>
                  </div>

                  {/* Top Stats */}
                  <div className="grid grid-cols-4 gap-4">
                    <div className="bg-white border border-gray-100 shadow-sm p-5 rounded-2xl">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Checks</span>
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center"><Activity className="w-4 h-4 text-blue-500" /></div>
                      </div>
                      <div className="text-3xl font-extrabold text-gray-900">12,403</div>
                      <div className="text-xs text-gray-400 mt-1 font-medium">All time</div>
                    </div>
                    
                    <div className="bg-white border border-gray-100 shadow-sm p-5 rounded-2xl">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Safe Deploys</span>
                        <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center"><ShieldCheck className="w-4 h-4 text-emerald-500" /></div>
                      </div>
                      <div className="text-3xl font-extrabold text-gray-900">12,361</div>
                      <div className="text-xs text-emerald-500 mt-1 font-bold">✓ Passed all checks</div>
                    </div>

                    <div className="bg-white border border-gray-100 shadow-sm p-5 rounded-2xl">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Blocked</span>
                        <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-rose-500" /></div>
                      </div>
                      <div className="text-3xl font-extrabold text-gray-900">42</div>
                      <div className="text-xs text-rose-500 mt-1 font-bold">Issues detected</div>
                    </div>

                    <div className="bg-white border border-gray-100 shadow-sm p-5 rounded-2xl">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Safe Rate</span>
                        <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center"><TrendingUp className="w-4 h-4 text-purple-500" /></div>
                      </div>
                      <div className="text-3xl font-extrabold text-gray-900">99.6%</div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2">
                        <div className="w-[99%] h-full bg-purple-500 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Bottom Row */}
                  <div className="grid grid-cols-3 gap-6">
                    <div className="col-span-2 bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
                      <div className="flex justify-between items-center mb-12">
                        <h3 className="font-bold text-gray-900">Recent Checks</h3>
                        <span className="text-blue-600 text-sm font-medium">View all &rarr;</span>
                      </div>
                      {/* Empty state like in screenshot */}
                      <div className="flex flex-col items-center justify-center pb-8 pt-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-4">
                          <GitPullRequest className="w-6 h-6 text-gray-300" />
                        </div>
                        <h4 className="text-gray-900 font-bold mb-1">No checks yet</h4>
                        <p className="text-gray-500 text-sm text-center max-w-xs mb-4">Install the Verto GitHub App on your repo and open a pull request to see checks here.</p>
                        <div className="px-4 py-2 border border-gray-200 rounded-lg text-blue-600 font-bold text-sm">Go to Settings</div>
                      </div>
                    </div>
                    <div className="col-span-1 space-y-6">
                      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6"><BarChart3 className="w-4 h-4 text-gray-400"/> Check Breakdown</h3>
                        <div className="space-y-5">
                          <div>
                            <div className="flex justify-between text-xs font-bold text-gray-700 mb-2"><span>Env Validation Pass Rate</span><span>100%</span></div>
                            <div className="h-2 w-full bg-gray-100 rounded-full"><div className="h-full bg-emerald-500 rounded-full w-full"></div></div>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs font-bold text-gray-700 mb-2"><span>DB Migration Pass Rate</span><span>100%</span></div>
                            <div className="h-2 w-full bg-gray-100 rounded-full"><div className="h-full bg-blue-500 rounded-full w-full"></div></div>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs font-bold text-gray-700 mb-2"><span>Performance Checks Pass Rate</span><span>100%</span></div>
                            <div className="h-2 w-full bg-gray-100 rounded-full"><div className="h-full bg-amber-500 rounded-full w-full"></div></div>
                          </div>
                        </div>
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
      <section id="pricing" className="py-32 scroll-mt-16 bg-white/40 border-t border-white/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">Simple, transparent pricing</h2>
          <p className="text-xl text-gray-600 mb-16 max-w-2xl mx-auto font-medium">Verto is currently entirely free for open source and early adopters.</p>

          <div className="glass-card p-12 text-left flex flex-col md:flex-row gap-16 items-center bg-white/60">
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
      <footer className="border-t border-gray-200/50 py-12 bg-white/80">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Verto Logo" className="w-6 h-6 opacity-60 grayscale drop-shadow-sm" />
            <span className="text-base font-bold text-gray-500 tracking-tight">Verto</span>
          </div>
          <p className="text-sm font-medium text-gray-400">© 2026 Verto · Built for modern development teams.</p>
          <div className="flex flex-wrap justify-center gap-8 text-sm font-semibold text-gray-500">
            <a href="#problem" className="hover:text-gray-900 transition-colors">Why Verto?</a>
            <a href="#how-it-works" className="hover:text-gray-900 transition-colors">How it Works</a>
            <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
            <Link href="/privacy" className="hover:text-gray-900 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-900 transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
