"use client";

import { Settings, Code, MessageSquare, Plus, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end pb-4 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Team Settings</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Settings Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-sm font-medium text-white mb-4 uppercase tracking-wider">Connected Integrations</h2>
            
            <div className="space-y-3">
              {/* GitHub App */}
              <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-md">
                <div className="flex items-center gap-4">
                  <Code className="w-5 h-5 text-white" />
                  <div>
                    <h3 className="text-sm font-medium text-white flex items-center gap-2">
                      GitHub App
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Automated PR checks active on 1 repository</p>
                  </div>
                </div>
                <button className="text-xs text-slate-300 hover:text-white px-3 py-1.5 border border-white/10 rounded transition-colors hover:bg-white/5">
                  Configure
                </button>
              </div>

              {/* Slack */}
              <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-md">
                <div className="flex items-center gap-4">
                  <MessageSquare className="w-5 h-5 text-[#E01E5A]" />
                  <div>
                    <h3 className="text-sm font-medium text-white flex items-center gap-2">
                      Slack Webhook
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">Sending alerts to #deployments</p>
                  </div>
                </div>
                <button className="text-xs text-slate-300 hover:text-white px-3 py-1.5 border border-white/10 rounded transition-colors hover:bg-white/5">
                  Configure
                </button>
              </div>

              {/* Discord */}
              <div className="flex items-center justify-between p-4 border border-white/10 border-dashed rounded-md">
                <div className="flex items-center gap-4">
                  <MessageSquare className="w-5 h-5 text-[#5865F2]" />
                  <div>
                    <h3 className="text-sm font-medium text-slate-300">Discord Webhook</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Not connected</p>
                  </div>
                </div>
                <button className="text-xs bg-white text-black hover:bg-slate-200 px-3 py-1.5 rounded transition-colors flex items-center gap-1.5 font-medium">
                  <Plus className="w-3.5 h-3.5" /> Connect
                </button>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h2 className="text-sm font-medium text-white mb-1 uppercase tracking-wider">Check Engine Config</h2>
            <p className="text-xs text-slate-400 mb-4">Customize which AI checks run on your pull requests.</p>
            
            <div className="space-y-1">
              {[
                { name: 'Environment Variable Validation', desc: 'Ensures secrets are not leaked or missing.', active: true },
                { name: 'Database Migration Classifier', desc: 'Flags risky schema changes and drops.', active: true },
                { name: 'N+1 Query Detector', desc: 'Scans for potential performance bottlenecks.', active: true },
                { name: 'Bundle Size Impact', desc: 'Warns if PR significantly increases bundle size.', active: false }
              ].map((check, i) => (
                <div key={i} className="flex items-start gap-3 p-2 hover:bg-white/5 rounded-md transition-colors">
                  <div className="mt-0.5">
                    <input 
                      type="checkbox" 
                      defaultChecked={check.active}
                      className="w-3.5 h-3.5 rounded border-white/20 bg-transparent text-white focus:ring-0 focus:ring-offset-0" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-200 cursor-pointer">{check.name}</label>
                    <p className="text-xs text-slate-500 mt-0.5">{check.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-4 border-t border-white/10">
              <button className="bg-white hover:bg-slate-200 text-black px-4 py-2 rounded-md transition-colors text-sm font-medium">
                Save Configuration
              </button>
            </div>
          </div>
        </div>
        
        {/* Side Info Column */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-white mb-2">Usage: Pro Plan</h3>
            <div className="w-full bg-white/10 rounded-full h-1.5 mb-2 mt-4">
              <div className="bg-white h-1.5 rounded-full w-3/4"></div>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>7,420 checks</span>
              <span>10,000 limit</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
