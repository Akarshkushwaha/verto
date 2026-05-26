"use client";

import { Settings, Code, MessageSquare, Plus, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const [stats, setStats] = useState({ total_checks: 0 });

  useEffect(() => {
    async function fetchStats() {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${API_URL}/api/stats`);
        if (res.ok) setStats(await res.json());
      } catch (err) {}
    }
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Team Settings</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Settings Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-wider">Connected Integrations</h2>
            
            <div className="space-y-3">
              {/* GitHub App */}
              <div className="flex items-center justify-between p-4 bg-white border border-gray-200 shadow-sm rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-gray-50 border border-gray-100 rounded-md">
                    <Code className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      GitHub App
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-100 font-medium">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Automated PR checks active on 1 repository</p>
                  </div>
                </div>
                <button className="text-xs text-gray-600 hover:text-gray-900 px-3 py-1.5 border border-gray-200 bg-gray-50 rounded-md transition-colors hover:bg-gray-100 font-medium">
                  Configure
                </button>
              </div>

              {/* Slack */}
              <div className="flex items-center justify-between p-4 bg-white border border-gray-200 shadow-sm rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-red-50 border border-red-100 rounded-md">
                    <MessageSquare className="w-5 h-5 text-[#E01E5A]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      Slack Webhook
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-100 font-medium">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Sending alerts to #deployments</p>
                  </div>
                </div>
                <button className="text-xs text-gray-600 hover:text-gray-900 px-3 py-1.5 border border-gray-200 bg-gray-50 rounded-md transition-colors hover:bg-gray-100 font-medium">
                  Configure
                </button>
              </div>

              {/* Discord */}
              <div className="flex items-center justify-between p-4 border border-gray-200 border-dashed rounded-lg bg-gray-50/50">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-md opacity-70">
                    <MessageSquare className="w-5 h-5 text-[#5865F2]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-600">Discord Webhook</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Not connected</p>
                  </div>
                </div>
                <button className="text-xs bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 font-medium">
                  <Plus className="w-3.5 h-3.5" /> Connect
                </button>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h2 className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Check Engine Config</h2>
            <p className="text-xs text-gray-500 mb-5">Customize which AI checks run on your pull requests.</p>
            
            <div className="space-y-1">
              {[
                { name: 'Environment Variable Validation', desc: 'Ensures secrets are not leaked or missing.', active: true },
                { name: 'Database Migration Classifier', desc: 'Flags risky schema changes and drops.', active: true },
                { name: 'N+1 Query Detector', desc: 'Scans for potential performance bottlenecks.', active: true },
                { name: 'Bundle Size Impact', desc: 'Warns if PR significantly increases bundle size.', active: false }
              ].map((check, i) => (
                <div key={i} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-100">
                  <div className="mt-0.5">
                    <input 
                      type="checkbox" 
                      defaultChecked={check.active}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-900 cursor-pointer">{check.name}</label>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{check.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-5 border-t border-gray-100">
              <button className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                Save Configuration
              </button>
            </div>
          </div>
        </div>
        
        {/* Side Info Column */}
        <div className="space-y-6">
          <div className="glass-card p-6 bg-gradient-to-b from-blue-50/50 to-white border-blue-100">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Usage: Pro Plan</h3>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2 mt-4">
              <div className="bg-blue-600 h-1.5 rounded-full shadow-sm transition-all duration-1000" style={{ width: `${Math.min((stats.total_checks / 10000) * 100, 100)}%` }}></div>
            </div>
            <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
              <span>{stats.total_checks.toLocaleString()} checks</span>
              <span>10,000 limit</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
