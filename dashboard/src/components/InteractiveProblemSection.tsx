"use client";

import { useState } from 'react';
import { GitPullRequest, XCircle, AlertTriangle, CheckCircle, Database, Zap, ArrowRight } from 'lucide-react';

export function InteractiveProblemSection() {
  const [activeTab, setActiveTab] = useState<'env' | 'migration' | 'nplusone'>('env');

  return (
    <section id="problem" className="py-24 bg-white/40 border-y border-white/50 backdrop-blur-sm relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-blue-100/50 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-64 h-64 bg-purple-100/50 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          
          {/* Left Side: Content & Tabs */}
          <div className="lg:w-1/2">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-6 leading-tight">
              Deployments shouldn&apos;t be terrifying.
            </h2>
            <p className="text-lg md:text-xl text-gray-600 mb-10 leading-relaxed">
              Manual code reviews are great for business logic, but humans notoriously miss hidden infrastructure bugs. Verto acts as a tireless, automated reviewer specifically designed to catch structural flaws before they merge.
            </p>
            
            <div className="flex flex-col gap-3">
              {/* Tab 1: Env Vars */}
              <button 
                onClick={() => setActiveTab('env')}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 text-left ${
                  activeTab === 'env' 
                    ? 'bg-rose-50 border-rose-200 shadow-md transform scale-[1.02]' 
                    : 'bg-white/50 border-gray-100 hover:bg-white hover:border-gray-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${activeTab === 'env' ? 'bg-rose-100 text-rose-600' : 'bg-gray-100 text-gray-400'}`}>
                    <XCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-lg ${activeTab === 'env' ? 'text-rose-900' : 'text-gray-700'}`}>Missing .env Variables</h3>
                    <p className={`text-sm ${activeTab === 'env' ? 'text-rose-700' : 'text-gray-500'}`}>Prevents production crashes</p>
                  </div>
                </div>
                {activeTab === 'env' && <ArrowRight className="w-5 h-5 text-rose-400" />}
              </button>

              {/* Tab 2: Migrations */}
              <button 
                onClick={() => setActiveTab('migration')}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 text-left ${
                  activeTab === 'migration' 
                    ? 'bg-amber-50 border-amber-200 shadow-md transform scale-[1.02]' 
                    : 'bg-white/50 border-gray-100 hover:bg-white hover:border-gray-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${activeTab === 'migration' ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-400'}`}>
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-lg ${activeTab === 'migration' ? 'text-amber-900' : 'text-gray-700'}`}>Destructive Migrations</h3>
                    <p className={`text-sm ${activeTab === 'migration' ? 'text-amber-700' : 'text-gray-500'}`}>Stops accidental data loss</p>
                  </div>
                </div>
                {activeTab === 'migration' && <ArrowRight className="w-5 h-5 text-amber-400" />}
              </button>

              {/* Tab 3: N+1 Queries */}
              <button 
                onClick={() => setActiveTab('nplusone')}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 text-left ${
                  activeTab === 'nplusone' 
                    ? 'bg-indigo-50 border-indigo-200 shadow-md transform scale-[1.02]' 
                    : 'bg-white/50 border-gray-100 hover:bg-white hover:border-gray-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${activeTab === 'nplusone' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-400'}`}>
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-lg ${activeTab === 'nplusone' ? 'text-indigo-900' : 'text-gray-700'}`}>Hidden N+1 Queries</h3>
                    <p className={`text-sm ${activeTab === 'nplusone' ? 'text-indigo-700' : 'text-gray-500'}`}>Catches performance bottlenecks</p>
                  </div>
                </div>
                {activeTab === 'nplusone' && <ArrowRight className="w-5 h-5 text-indigo-400" />}
              </button>
            </div>
          </div>
          
          {/* Right Side: Interactive Mock UI */}
          <div className="lg:w-1/2 w-full">
            <div className="glass-card overflow-hidden shadow-2xl shadow-gray-200/50 border border-white/60 rounded-2xl relative">
              
              {/* Header */}
              <div className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 bg-white/90 backdrop-blur">
                <GitPullRequest className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-mono text-gray-500">github.com/org/repo/pull/402</span>
                <div className="ml-auto flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                  <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                  <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                </div>
              </div>

              {/* Dynamic Content */}
              <div className="p-8 bg-gray-50/50 min-h-[320px] relative">
                <div className="absolute top-8 left-8 right-8 transition-all duration-500">
                  
                  {/* Env Var Content */}
                  <div className={`space-y-4 transition-all duration-500 absolute w-full ${activeTab === 'env' ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 translate-y-4 pointer-events-none -z-10'}`}>
                    <div className="flex gap-4 p-5 rounded-xl border border-rose-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                      <XCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                          Missing Environment Variable
                          <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">Failed</span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          The variable <code className="bg-gray-100 px-1 py-0.5 rounded text-rose-600">STRIPE_SECRET_KEY</code> is referenced in <code className="bg-gray-100 px-1 py-0.5 rounded">src/payments.ts</code> but is missing from <code className="bg-gray-100 px-1 py-0.5 rounded">.env.example</code>. This will cause the deployment to crash.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4 p-5 rounded-xl border border-gray-200 bg-white/50 opacity-50 grayscale">
                      <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-gray-900 mb-1">Database Migrations</div>
                        <p className="text-sm text-gray-500">No destructive operations found.</p>
                      </div>
                    </div>
                  </div>

                  {/* Migration Content */}
                  <div className={`space-y-4 transition-all duration-500 absolute w-full ${activeTab === 'migration' ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 translate-y-4 pointer-events-none -z-10'}`}>
                    <div className="flex gap-4 p-5 rounded-xl border border-amber-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                      <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                          Destructive Migration Detected
                          <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">Warning</span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          Migration <code className="bg-gray-100 px-1 py-0.5 rounded text-amber-600">20231012_drop_users.sql</code> drops the <code className="bg-gray-100 px-1 py-0.5 rounded">email</code> column from the <code className="bg-gray-100 px-1 py-0.5 rounded">users</code> table. This will result in irreversible data loss.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4 p-5 rounded-xl border border-gray-200 bg-white/50 opacity-50 grayscale">
                      <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-gray-900 mb-1">Environment Variables</div>
                        <p className="text-sm text-gray-500">All referenced variables exist.</p>
                      </div>
                    </div>
                  </div>

                  {/* N+1 Content */}
                  <div className={`space-y-4 transition-all duration-500 absolute w-full ${activeTab === 'nplusone' ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 translate-y-4 pointer-events-none -z-10'}`}>
                    <div className="flex gap-4 p-5 rounded-xl border border-indigo-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                      <Zap className="w-6 h-6 text-indigo-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                          Performance: N+1 Query
                          <span className="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">Critical</span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed mb-3">
                          Found a database query inside a loop in <code className="bg-gray-100 px-1 py-0.5 rounded">src/api/users.ts:42</code>. This will exponentially degrade performance as the user base grows.
                        </p>
                        <div className="bg-gray-900 rounded-lg p-3 overflow-x-auto text-xs font-mono text-blue-300">
                          <div><span className="text-purple-400">for</span> (const user <span className="text-purple-400">of</span> users) {'{'}</div>
                          <div className="pl-4 border-l-2 border-rose-500 bg-rose-500/10 -ml-3 pl-6"><span className="text-purple-400">await</span> db.query(<span className="text-green-300">&apos;SELECT * FROM posts WHERE user_id = ?&apos;</span>, [user.id]);</div>
                          <div>{'}'}</div>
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
  );
}
