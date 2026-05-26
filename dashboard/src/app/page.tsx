import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { auth } from '@clerk/nextjs/server';

export default async function LandingPage() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 max-w-7xl mx-auto border-b border-gray-100">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-900">
            <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
            <line x1="12" y1="22" x2="12" y2="15.5"></line>
            <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
            <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
            <line x1="12" y1="2" x2="12" y2="8.5"></line>
          </svg>
          <span className="text-xl font-bold tracking-tight text-gray-900">Verto</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="https://github.com/Akarshkushwaha/verto" target="_blank" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
            GitHub
          </Link>
          {userId ? (
            <Link href="/dashboard" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
              Go to Dashboard
            </Link>
          ) : (
            <Link href="/sign-in" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
              Sign In
            </Link>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-8 pt-32 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-sm font-medium mb-8 border border-blue-100">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Verto 1.0 is now live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold text-gray-900 tracking-tight leading-tight mb-6">
          The missing step between <br />
          <span className="text-blue-600">Canary and Production</span>
        </h1>
        
        <p className="text-lg md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          Verto automatically runs AI-powered heuristic checks on your pull requests. Catch missing environment variables, risky database migrations, and N+1 queries before they break production.
        </p>
        
        <div className="flex items-center justify-center gap-4 flex-col sm:flex-row">
          <Link href="/dashboard" className="px-8 py-3 text-base font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm hover:shadow flex items-center gap-2">
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="https://github.com/Akarshkushwaha/verto" target="_blank" className="px-8 py-3 text-base font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all shadow-sm">
            View Documentation
          </Link>
        </div>
      </main>

      {/* Features Grid */}
      <section className="bg-gray-50 py-24 border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-4">Everything you need for safer deploys</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Verto integrates directly with your GitHub repositories to provide instant feedback on every pull request.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow transition-shadow">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6 border border-emerald-100">
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Env Validation</h3>
              <p className="text-gray-500 leading-relaxed">
                Automatically scans your code and .env.example to ensure no secrets are missing or leaked before deployment.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow transition-shadow">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 border border-blue-100">
                <CheckCircle2 className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Schema Protection</h3>
              <p className="text-gray-500 leading-relaxed">
                Analyzes database migrations to flag destructive operations like column drops or missing concurrent indexes.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow transition-shadow">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-6 border border-amber-100">
                <Zap className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Performance Checks</h3>
              <p className="text-gray-500 leading-relaxed">
                Detects potential N+1 query patterns and significant bundle size increases during the review phase.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-white py-12 border-t border-gray-100 text-center">
        <p className="text-sm text-gray-500">© 2026 Verto. Built with Next.js and Clerk.</p>
      </footer>
    </div>
  );
}
