"use client";

import { Settings, Code, MessageSquare, Plus, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const [stats, setStats] = useState({ total_checks: 0 });
  const [rules, setRules] = useState<any[]>([]);
  const [newRule, setNewRule] = useState({ name: '', regex_pattern: '', failure_level: 'danger' });
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [isSavingEngine, setIsSavingEngine] = useState(false);
  const [engineSaved, setEngineSaved] = useState(false);

  const handleSaveEngine = () => {
    setIsSavingEngine(true);
    setTimeout(() => {
      setIsSavingEngine(false);
      setEngineSaved(true);
      setTimeout(() => setEngineSaved(false), 2000);
    }, 800);
  };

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
      <div className="flex justify-between items-end pb-4 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Team Settings</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Settings Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-xs font-bold text-gray-500 mb-4 uppercase tracking-wider">Connected Integrations</h2>
            
            <div className="space-y-3">
              {/* GitHub App */}
              <div className="flex items-center justify-between p-4 bg-[#16181D] border border-white/10 shadow-sm rounded-lg hover:border-white/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-black/40 border border-white/5 rounded-md">
                    <Code className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      GitHub App
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#00E676]/10 text-[#00E676] border border-[#00E676]/30 font-medium shadow-[0_0_8px_rgba(0,230,118,0.2)]">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Automated PR checks active on 1 repository</p>
                  </div>
                </div>
                <button className="text-xs text-gray-400 hover:text-white px-3 py-1.5 border border-white/10 bg-black/40 rounded-md transition-colors hover:bg-white/5 font-medium">
                  Configure
                </button>
              </div>

              {/* Slack */}
              <div className="flex items-center justify-between p-4 bg-[#16181D] border border-white/10 shadow-sm rounded-lg hover:border-white/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-[#E01E5A]/10 border border-[#E01E5A]/20 rounded-md">
                    <MessageSquare className="w-5 h-5 text-[#E01E5A]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      Slack Webhook
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#00E676]/10 text-[#00E676] border border-[#00E676]/30 font-medium shadow-[0_0_8px_rgba(0,230,118,0.2)]">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Sending alerts to #deployments</p>
                  </div>
                </div>
                <button className="text-xs text-gray-400 hover:text-white px-3 py-1.5 border border-white/10 bg-black/40 rounded-md transition-colors hover:bg-white/5 font-medium">
                  Configure
                </button>
              </div>

              {/* Discord */}
              <div className="flex items-center justify-between p-4 border border-white/10 border-dashed rounded-lg bg-black/20">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-[#5865F2]/10 border border-[#5865F2]/20 rounded-md opacity-70">
                    <MessageSquare className="w-5 h-5 text-[#5865F2]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400">Discord Webhook</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Not connected</p>
                  </div>
                </div>
                <button className="text-xs bg-[#1A1C23] text-gray-300 border border-white/10 shadow-sm hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 font-medium">
                  <Plus className="w-3.5 h-3.5" /> Connect
                </button>
              </div>

              {/* Vercel */}
              <div className="flex items-center justify-between p-4 border border-white/10 border-dashed rounded-lg bg-black/20">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white/5 border border-white/10 rounded-md opacity-70">
                    <svg className="w-5 h-5 text-gray-400" viewBox="0 0 76 65" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor"/></svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400">Vercel Environment Sync</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Sync production env vars</p>
                  </div>
                </div>
                <button className="text-xs bg-[#1A1C23] text-gray-300 border border-white/10 shadow-sm hover:text-white hover:bg-white/10 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 font-medium">
                  <Plus className="w-3.5 h-3.5" /> Connect
                </button>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h2 className="text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">Check Engine Config</h2>
            <p className="text-xs text-gray-500 mb-5">Customize which AI checks run on your pull requests.</p>
            
            <div className="space-y-1">
              {[
                { name: 'Environment Variable Validation', desc: 'Ensures secrets are not leaked or missing.', active: true },
                { name: 'Database Migration Classifier', desc: 'Flags risky schema changes and drops.', active: true },
                { name: 'N+1 Query Detector', desc: 'Scans for potential performance bottlenecks.', active: true },
                { name: 'Bundle Size Impact', desc: 'Warns if PR significantly increases bundle size.', active: false }
              ].map((check, i) => (
                <div key={i} className="flex items-start gap-3 p-3 hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10">
                  <div className="mt-0.5">
                    <input 
                      type="checkbox" 
                      defaultChecked={check.active}
                      className="w-4 h-4 rounded bg-black border-white/20 text-blue-500 focus:ring-blue-500/50" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-200 cursor-pointer">{check.name}</label>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{check.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-5 border-t border-white/10">
              <button 
                onClick={handleSaveEngine}
                disabled={isSavingEngine || engineSaved}
                className="bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_12px_rgba(37,99,235,0.4)] px-4 py-2 rounded-lg transition-all text-sm font-medium disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSavingEngine ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Saving...
                  </>
                ) : engineSaved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Saved!
                  </>
                ) : (
                  'Save Configuration'
                )}
              </button>
            </div>
          </div>

          {/* Custom Rules Config */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Custom Check Rules</h2>
              <button 
                onClick={() => setIsAddingRule(!isAddingRule)}
                className="text-xs flex items-center gap-1 font-semibold text-blue-500 hover:text-blue-400 transition-colors drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
              >
                <Plus className="w-3.5 h-3.5" /> {isAddingRule ? "Cancel" : "Add Rule"}
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-5">Define your own regex-based code checks for every PR.</p>

            {isAddingRule && (
              <form onSubmit={handleAddRule} className="mb-6 p-4 bg-[#1A1C23] border border-white/10 rounded-lg space-y-4 shadow-inner">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Rule Name</label>
                  <input type="text" required value={newRule.name} onChange={e => setNewRule({...newRule, name: e.target.value})} className="w-full text-sm bg-black/50 border border-white/10 text-white rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500/50 px-3 py-2 placeholder-gray-600" placeholder="e.g., No AWS Keys" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Regex Pattern</label>
                  <input type="text" required value={newRule.regex_pattern} onChange={e => setNewRule({...newRule, regex_pattern: e.target.value})} className="w-full text-sm bg-black/50 border border-white/10 text-white rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500/50 font-mono px-3 py-2 placeholder-gray-600" placeholder="AKIA[0-9A-Z]{16}" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Failure Level</label>
                  <select value={newRule.failure_level} onChange={e => setNewRule({...newRule, failure_level: e.target.value})} className="w-full text-sm bg-black/50 border border-white/10 text-white rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500/50 px-3 py-2">
                    <option value="danger" className="bg-[#1A1C23]">Danger (Blocks merge)</option>
                    <option value="caution" className="bg-[#1A1C23]">Caution (Warns only)</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-md transition-all shadow-[0_0_12px_rgba(37,99,235,0.4)] text-sm">Save Rule</button>
              </form>
            )}

            {rules.length === 0 && !isAddingRule ? (
              <div className="text-center py-6 bg-black/20 border border-white/10 border-dashed rounded-lg">
                <p className="text-sm text-gray-500">No custom rules configured yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rules.map(rule => (
                  <div key={rule.id} className="flex items-start justify-between p-3 bg-[#16181D] border border-white/10 rounded-lg shadow-sm hover:border-white/20 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-white">{rule.name}</span>
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md ${rule.failure_level === 'danger' ? 'badge-danger' : 'badge-caution'}`}>
                          {rule.failure_level}
                        </span>
                      </div>
                      <code className="text-xs bg-black text-gray-300 border border-white/5 px-1.5 py-0.5 rounded">{rule.regex_pattern}</code>
                    </div>
                    <button onClick={() => handleDeleteRule(rule.id)} className="text-xs text-[#FF3366] hover:text-[#FF3366] font-medium px-2 py-1 bg-[#FF3366]/10 hover:bg-[#FF3366]/20 border border-[#FF3366]/20 rounded transition-colors shadow-[0_0_8px_rgba(255,51,102,0.1)]">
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
          <div className="glass-card p-6 bg-gradient-to-b from-[#3B82F6]/10 to-[#16181D] border-[#3B82F6]/20">
            <h3 className="text-sm font-semibold text-white mb-2">Usage: Pro Plan</h3>
            <div className="w-full bg-black/50 rounded-full h-1.5 mb-2 mt-4 border border-white/5">
              <div className="bg-blue-500 h-1.5 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] transition-all duration-1000" style={{ width: `${Math.min((stats.total_checks / 10000) * 100, 100)}%` }}></div>
            </div>
            <div className="flex justify-between items-center text-xs text-gray-400 font-medium">
              <span>{stats.total_checks.toLocaleString()} checks</span>
              <span>10,000 limit</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
