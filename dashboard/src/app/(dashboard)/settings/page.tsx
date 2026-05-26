"use client";

import { Settings, Code, MessageSquare, Plus, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Settings className="w-8 h-8 text-violet-400" />
            Team Settings
          </h1>
          <p className="text-slate-400 mt-2">Manage your integrations and team preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Settings Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Connected Integrations</h2>
            
            <div className="space-y-4">
              {/* GitHub App */}
              <div className="flex items-center justify-between p-4 bg-black/20 border border-white/5 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/5 rounded-lg">
                    <Code className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-medium text-white flex items-center gap-2">
                      GitHub App
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Connected
                      </span>
                    </h3>
                    <p className="text-sm text-slate-400 mt-0.5">Automated PR checks active on 1 repository</p>
                  </div>
                </div>
                <button className="text-sm text-slate-400 hover:text-white px-4 py-2 border border-white/10 rounded-lg transition-colors hover:bg-white/5">
                  Configure
                </button>
              </div>

              {/* Slack */}
              <div className="flex items-center justify-between p-4 bg-black/20 border border-white/5 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-[#E01E5A]/10 rounded-lg">
                    <MessageSquare className="w-6 h-6 text-[#E01E5A]" />
                  </div>
                  <div>
                    <h3 className="font-medium text-white flex items-center gap-2">
                      Slack Webhook
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Connected
                      </span>
                    </h3>
                    <p className="text-sm text-slate-400 mt-0.5">Sending alerts to #deployments</p>
                  </div>
                </div>
                <button className="text-sm text-slate-400 hover:text-white px-4 py-2 border border-white/10 rounded-lg transition-colors hover:bg-white/5">
                  Configure
                </button>
              </div>

              {/* Discord */}
              <div className="flex items-center justify-between p-4 bg-black/20 border border-white/5 rounded-xl border-dashed">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-[#5865F2]/10 rounded-lg">
                    <MessageSquare className="w-6 h-6 text-[#5865F2]" />
                  </div>
                  <div>
                    <h3 className="font-medium text-white">Discord Webhook</h3>
                    <p className="text-sm text-slate-400 mt-0.5">Not connected</p>
                  </div>
                </div>
                <button className="text-sm bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 font-medium">
                  <Plus className="w-4 h-4" /> Connect
                </button>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Check Engine Config</h2>
            <p className="text-slate-400 mb-6">Customize which AI checks run on your pull requests.</p>
            
            <div className="space-y-3">
              {[
                { name: 'Environment Variable Validation', desc: 'Ensures secrets are not leaked or missing.', active: true },
                { name: 'Database Migration Classifier', desc: 'Flags risky schema changes and drops.', active: true },
                { name: 'N+1 Query Detector', desc: 'Scans for potential performance bottlenecks.', active: true },
                { name: 'Bundle Size Impact', desc: 'Warns if PR significantly increases bundle size.', active: false }
              ].map((check, i) => (
                <div key={i} className="flex items-start gap-3 p-3 hover:bg-white/5 rounded-lg transition-colors">
                  <div className="mt-1">
                    <input 
                      type="checkbox" 
                      defaultChecked={check.active}
                      className="w-4 h-4 rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-emerald-500/50 focus:ring-offset-gray-900" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white cursor-pointer">{check.name}</label>
                    <p className="text-xs text-slate-400 mt-0.5">{check.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-6 border-t border-white/5">
              <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                Save Configuration
              </button>
            </div>
          </div>
        </div>
        
        {/* Side Info Column */}
        <div className="space-y-6">
          <div className="glass-card p-6 bg-gradient-to-b from-violet-500/10 to-transparent border-violet-500/20">
            <h3 className="text-lg font-semibold text-white mb-2">Pro Plan</h3>
            <p className="text-sm text-slate-400 mb-4">You have unlimited deployment checks and priority AI processing.</p>
            <div className="w-full bg-black/40 rounded-full h-2 mb-2">
              <div className="bg-violet-500 h-2 rounded-full w-3/4"></div>
            </div>
            <p className="text-xs text-slate-500 text-right">7,420 / 10,000 monthly checks</p>
          </div>
        </div>

      </div>
    </div>
  );
}
