"use client";

import { XCircle, AlertTriangle, Zap, Database, FileCode2, Activity } from 'lucide-react';

export function InteractiveProblemSection() {
  return (
    <section id="problem" className="py-32 relative overflow-hidden border-t border-white/20">
      {/* Subtle Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-white/40 to-transparent rounded-[100%] opacity-50 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Centered Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
            Deployments shouldn&apos;t be terrifying.
          </h2>
          <p className="text-xl text-gray-600 leading-relaxed">
            Manual code reviews miss structural flaws. A single missing environment variable or dropped database column can take down production. Verto acts as a tireless, automated reviewer to catch these disasters before they merge.
          </p>
        </div>

        {/* 4-Card Grid Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: Config Archaeology & Graph Memory (Capi) */}
          <div className="group bg-white/60 backdrop-blur-xl rounded-3xl border border-white/80 shadow-lg shadow-gray-200/20 hover:shadow-2xl hover:shadow-gray-200/40 transition-all duration-500 overflow-hidden flex flex-col">
            <div className="h-48 bg-white/40 border-b border-white/50 p-6 relative flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
              {/* Abstract Visual */}
              <div className="relative z-10 w-full max-w-[240px] bg-rose-950 text-rose-100 rounded-xl p-4 shadow-lg border border-rose-800">
                <div className="text-[10px] font-mono text-rose-300 mb-1">CAPI ARCHAEOLOGY ENGINE</div>
                <div className="text-xs font-mono text-rose-200">DB_POOL_SIZE = 30</div>
                <div className="mt-3 bg-rose-500/30 border border-rose-400/50 rounded p-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-[10px] text-rose-100 font-bold">Danger Score: 85/100 (OOM risk)</span>
                </div>
              </div>
            </div>
            <div className="p-8 flex-1">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Config Archaeology</h3>
              <p className="text-gray-600 leading-relaxed">
                Powered by Capi&apos;s neuro-symbolic graph memory (Cognee), Verto audits environment variables against historical commits and past production outages.
              </p>
            </div>
          </div>

          {/* Card 2: Missing Env */}
          <div className="group bg-white/60 backdrop-blur-xl rounded-3xl border border-white/80 shadow-lg shadow-gray-200/20 hover:shadow-2xl hover:shadow-gray-200/40 transition-all duration-500 overflow-hidden flex flex-col translate-y-0 lg:translate-y-6">
            <div className="h-48 bg-white/40 border-b border-white/50 p-6 relative flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
              {/* Abstract Visual */}
              <div className="relative z-10 flex gap-4 items-center w-full max-w-[240px]">
                <div className="flex-1 bg-white p-3 rounded-lg shadow-sm border border-gray-200 text-center">
                  <FileCode2 className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                  <div className="text-[10px] font-mono text-gray-500">payments.ts</div>
                </div>
                <div className="w-8 h-0.5 bg-rose-400 relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-rose-100 text-rose-600 rounded-full p-1 border border-rose-200">
                    <XCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex-1 bg-white p-3 rounded-lg shadow-sm border border-rose-200 border-dashed text-center opacity-50">
                  <FileCode2 className="w-6 h-6 mx-auto mb-2 text-gray-400" />
                  <div className="text-[10px] font-mono text-gray-400">.env</div>
                </div>
              </div>
            </div>
            <div className="p-8 flex-1">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6">
                <XCircle className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Missing Secrets</h3>
              <p className="text-gray-600 leading-relaxed">
                Verto statically analyzes your codebase to ensure every referenced environment variable exists in your <code className="bg-gray-100 px-1 rounded">.env.example</code>.
              </p>
            </div>
          </div>

          {/* Card 2: Destructive Migrations */}
          <div className="group bg-white/60 backdrop-blur-xl rounded-3xl border border-white/80 shadow-lg shadow-gray-200/20 hover:shadow-2xl hover:shadow-gray-200/40 transition-all duration-500 overflow-hidden flex flex-col translate-y-0 md:translate-y-8">
            <div className="h-48 bg-white/40 border-b border-white/50 p-6 relative flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
              {/* Abstract Visual */}
              <div className="relative z-10 w-full max-w-[240px] bg-gray-900 rounded-xl p-4 shadow-lg border border-gray-800">
                <div className="text-[10px] font-mono text-gray-400 mb-2">2023_drop_users.sql</div>
                <div className="text-xs font-mono text-rose-400">DROP TABLE users;</div>
                <div className="mt-3 bg-amber-500/20 border border-amber-500/50 rounded p-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-[10px] text-amber-200">Destructive operation blocked</span>
                </div>
              </div>
            </div>
            <div className="p-8 flex-1">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Bad Migrations</h3>
              <p className="text-gray-600 leading-relaxed">
                Catch dropped columns, missing indexes, and destructive schema changes before they wipe out production data.
              </p>
            </div>
          </div>

          {/* Card 3: N+1 Queries */}
          <div className="group bg-white/60 backdrop-blur-xl rounded-3xl border border-white/80 shadow-lg shadow-gray-200/20 hover:shadow-2xl hover:shadow-gray-200/40 transition-all duration-500 overflow-hidden flex flex-col">
            <div className="h-48 bg-white/40 border-b border-white/50 p-6 relative flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
              {/* Abstract Visual */}
              <div className="relative z-10 w-full max-w-[240px]">
                <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200 mb-2 relative z-20">
                  <div className="text-[10px] font-mono text-purple-600">for (const item of items) {'{'}</div>
                  <div className="text-[10px] font-mono text-gray-600 pl-4 border-l-2 border-indigo-400 ml-1">await db.find(item.id)</div>
                  <div className="text-[10px] font-mono text-purple-600">{'}'}</div>
                </div>
                <div className="bg-indigo-50 rounded-xl p-3 shadow-sm border border-indigo-100 -mt-6 pt-8 flex items-center justify-between">
                  <Activity className="w-4 h-4 text-indigo-500" />
                  <span className="text-[10px] text-indigo-700 font-bold uppercase">Performance Warning</span>
                </div>
              </div>
            </div>
            <div className="p-8 flex-1">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">N+1 Queries</h3>
              <p className="text-gray-600 leading-relaxed">
                Verto traces data flow and ORM patterns to flag performance bottlenecks like database queries inside loops.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
