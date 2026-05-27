"use client";

import { Settings, Code, MessageSquare, Plus, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const [stats, setStats] = useState({ total_checks: 0 });
  const [rules, setRules] = useState<any[]>([]);
  const [newRule, setNewRule] = useState({ name: '', regex_pattern: '', failure_level: 'danger' });
  const [isAddingRule, setIsAddingRule] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const [statsRes, rulesRes] = await Promise.all([
          fetch(`${API_URL}/api/stats`),
          fetch(`${API_URL}/api/rules`)
        ]);
        if (statsRes.ok) setStats(await statsRes.json());
        if (rulesRes.ok) setRules(await rulesRes.json());
      } catch (err) {}
    }
    fetchData();
  }, []);

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/rules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRule)
      });
      if (res.ok) {
        const rule = await res.json();
        setRules([...rules, rule]);
        setNewRule({ name: '', regex_pattern: '', failure_level: 'danger' });
        setIsAddingRule(false);
      }
    } catch (err) {}
  };

  const handleDeleteRule = async (id: number) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/rules/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setRules(rules.filter(r => r.id !== id));
      }
    } catch (err) {}
  };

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

              {/* Vercel */}
              <div className="flex items-center justify-between p-4 border border-gray-200 border-dashed rounded-lg bg-gray-50/50">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-black border border-gray-800 rounded-md opacity-70">
                    <svg className="w-5 h-5 text-white" viewBox="0 0 76 65" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor"/></svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-600">Vercel Environment Sync</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Sync production env vars</p>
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

          {/* Custom Rules Config */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Custom Check Rules</h2>
              <button 
                onClick={() => setIsAddingRule(!isAddingRule)}
                className="text-xs flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> {isAddingRule ? "Cancel" : "Add Rule"}
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-5">Define your own regex-based code checks for every PR.</p>

            {isAddingRule && (
              <form onSubmit={handleAddRule} className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Rule Name</label>
                  <input type="text" required value={newRule.name} onChange={e => setNewRule({...newRule, name: e.target.value})} className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2" placeholder="e.g., No AWS Keys" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Regex Pattern</label>
                  <input type="text" required value={newRule.regex_pattern} onChange={e => setNewRule({...newRule, regex_pattern: e.target.value})} className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 font-mono px-3 py-2" placeholder="AKIA[0-9A-Z]{16}" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Failure Level</label>
                  <select value={newRule.failure_level} onChange={e => setNewRule({...newRule, failure_level: e.target.value})} className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2">
                    <option value="danger">Danger (Blocks merge)</option>
                    <option value="caution">Caution (Warns only)</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-md transition-colors text-sm shadow-sm">Save Rule</button>
              </form>
            )}

            {rules.length === 0 && !isAddingRule ? (
              <div className="text-center py-6 bg-gray-50 border border-gray-200 border-dashed rounded-lg">
                <p className="text-sm text-gray-500">No custom rules configured yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rules.map(rule => (
                  <div key={rule.id} className="flex items-start justify-between p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-gray-900">{rule.name}</span>
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md ${rule.failure_level === 'danger' ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
                          {rule.failure_level}
                        </span>
                      </div>
                      <code className="text-xs bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded">{rule.regex_pattern}</code>
                    </div>
                    <button onClick={() => handleDeleteRule(rule.id)} className="text-xs text-rose-600 hover:text-rose-800 font-medium px-2 py-1 bg-rose-50 hover:bg-rose-100 rounded transition-colors">
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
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
