"use client";

import { Settings, Code, MessageSquare, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';

export default function SettingsPage() {
  const { getToken } = useAuth();
  const [stats, setStats] = useState({ total_checks: 0 });
  const [rules, setRules] = useState<any[]>([]);
  const [newRule, setNewRule] = useState({ name: '', regex_pattern: '', failure_level: 'danger' });
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [isSavingEngine, setIsSavingEngine] = useState(false);
  const [engineSaved, setEngineSaved] = useState(false);
  const [engineConfig, setEngineConfig] = useState([
    { id: 'env_var', name: 'Environment Variable Validation', desc: 'Ensures secrets are not leaked or missing.', active: true },
    { id: 'db_mig', name: 'Database Migration Classifier', desc: 'Flags risky schema changes and drops.', active: true },
    { id: 'n1_query', name: 'N+1 Query Detector', desc: 'Scans for potential performance bottlenecks.', active: true },
    { id: 'bundle_size', name: 'Bundle Size Impact', desc: 'Warns if PR significantly increases bundle size.', active: false }
  ]);

  useEffect(() => {
    const savedConfig = localStorage.getItem('verto_engine_config');
    if (savedConfig) {
      try {
        setEngineConfig(JSON.parse(savedConfig));
      } catch (e) {}
    }
  }, []);

  const handleToggleCheck = (index: number) => {
    const newConfig = [...engineConfig];
    newConfig[index].active = !newConfig[index].active;
    setEngineConfig(newConfig);
  };

  const handleSaveEngine = () => {
    setIsSavingEngine(true);
    localStorage.setItem('verto_engine_config', JSON.stringify(engineConfig));
    setTimeout(() => {
      setIsSavingEngine(false);
      setEngineSaved(true);
      setTimeout(() => setEngineSaved(false), 2000);
    }, 800);
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const token = await getToken();
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const [statsRes, rulesRes] = await Promise.all([
          fetch(`${API_URL}/api/stats`, { headers }),
          fetch(`${API_URL}/api/rules`, { headers })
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
      const token = await getToken();
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/rules`, {
        method: 'POST',
        headers,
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
      const token = await getToken();
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/rules/${id}`, { method: 'DELETE', headers });
      if (res.ok) {
        setRules(rules.filter(r => r.id !== id));
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Team Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage integrations, check engines, and custom rules.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Settings Column */}
        <div className="lg:col-span-2 space-y-6">

          {/* Connected Integrations */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Connected Integrations</h2>
            
            <div className="space-y-3">
              {/* GitHub App */}
              <div className="flex items-center justify-between p-4 bg-gray-50/50 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center">
                    <Code className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      GitHub App
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 font-semibold">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Automated PR checks active on 1 repository</p>
                  </div>
                </div>
                <a 
                  href={process.env.NEXT_PUBLIC_GITHUB_APP_INSTALL_URL || "https://github.com/apps/verto-deploy-checker"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 bg-white rounded-lg transition-colors hover:bg-gray-50 font-medium shadow-sm block text-center">
                  Configure
                </a>
              </div>

              {/* Slack */}
              <div className="flex items-center justify-between p-4 bg-gray-50/50 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#E01E5A]/10 rounded-lg flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-[#E01E5A]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      Slack Webhook
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 font-semibold">
                        Connected
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Sending alerts to #deployments</p>
                  </div>
                </div>
                <button 
                  onClick={() => alert('Slack webhook integration is already connected. Configuration coming soon!')}
                  className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 bg-white rounded-lg transition-colors hover:bg-gray-50 font-medium shadow-sm">
                  Configure
                </button>
              </div>

              {/* Discord */}
              <div className="flex items-center justify-between p-4 border border-gray-200 border-dashed rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#5865F2]/10 rounded-lg flex items-center justify-center opacity-60">
                    <MessageSquare className="w-5 h-5 text-[#5865F2]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400">Discord Webhook</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Not connected</p>
                  </div>
                </div>
                <button 
                  onClick={() => alert('Discord webhook connection flow coming soon!')}
                  className="text-xs text-gray-600 border border-gray-200 bg-white shadow-sm hover:bg-gray-50 hover:border-gray-300 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 font-medium">
                  <Plus className="w-3.5 h-3.5" /> Connect
                </button>
              </div>

              {/* Vercel */}
              <div className="flex items-center justify-between p-4 border border-gray-200 border-dashed rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center opacity-60">
                    <svg className="w-5 h-5 text-gray-500" viewBox="0 0 76 65" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor"/></svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400">Vercel Environment Sync</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Sync production env vars</p>
                  </div>
                </div>
                <button 
                  onClick={() => alert('Vercel Environment Sync connection flow coming soon!')}
                  className="text-xs text-gray-600 border border-gray-200 bg-white shadow-sm hover:bg-gray-50 hover:border-gray-300 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 font-medium">
                  <Plus className="w-3.5 h-3.5" /> Connect
                </button>
              </div>
            </div>
          </div>
          
          {/* Check Engine Config */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">Check Engine Config</h2>
            <p className="text-xs text-gray-500 mb-5">Customize which AI checks run on your pull requests.</p>
            
            <div className="space-y-1">
              {engineConfig.map((check, i) => (
                <div key={i} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="mt-0.5">
                    <input 
                      type="checkbox" 
                      checked={check.active}
                      onChange={() => handleToggleCheck(i)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500/30 cursor-pointer" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-900 cursor-pointer" onClick={() => handleToggleCheck(i)}>{check.name}</label>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{check.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-5 border-t border-gray-100">
              <button 
                onClick={handleSaveEngine}
                disabled={isSavingEngine || engineSaved}
                className="btn-primary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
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
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-sm font-semibold text-gray-900">Custom Check Rules</h2>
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
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Rule Name</label>
                  <input type="text" required value={newRule.name} onChange={e => setNewRule({...newRule, name: e.target.value})} className="w-full text-sm bg-white border border-gray-300 text-gray-900 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500/20 px-3 py-2 placeholder-gray-400" placeholder="e.g., No AWS Keys" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Regex Pattern</label>
                  <input type="text" required value={newRule.regex_pattern} onChange={e => setNewRule({...newRule, regex_pattern: e.target.value})} className="w-full text-sm bg-white border border-gray-300 text-gray-900 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500/20 font-mono px-3 py-2 placeholder-gray-400" placeholder="AKIA[0-9A-Z]{16}" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Failure Level</label>
                  <select value={newRule.failure_level} onChange={e => setNewRule({...newRule, failure_level: e.target.value})} className="w-full text-sm bg-white border border-gray-300 text-gray-900 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500/20 px-3 py-2">
                    <option value="danger">Danger (Blocks merge)</option>
                    <option value="caution">Caution (Warns only)</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary w-full">Save Rule</button>
              </form>
            )}

            {rules.length === 0 && !isAddingRule ? (
              <div className="text-center py-8 bg-gray-50 border border-gray-200 border-dashed rounded-lg">
                <p className="text-sm text-gray-400">No custom rules configured yet.</p>
                <p className="text-xs text-gray-400 mt-1">Click &quot;Add Rule&quot; above to get started.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rules.map(rule => (
                  <div key={rule.id} className="flex items-start justify-between p-4 bg-gray-50/50 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-sm font-semibold text-gray-900">{rule.name}</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${rule.failure_level === 'danger' ? 'badge-danger' : 'badge-caution'}`}>
                          {rule.failure_level}
                        </span>
                      </div>
                      <code className="text-xs bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-md font-mono">{rule.regex_pattern}</code>
                    </div>
                    <button onClick={() => handleDeleteRule(rule.id)} className="text-xs text-red-500 hover:text-red-600 font-medium px-2.5 py-1.5 bg-red-50 hover:bg-red-100 border border-red-100 rounded-lg transition-colors flex items-center gap-1.5">
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Side Info Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <h3 className="text-sm font-semibold text-gray-900">Usage: Pro Plan</h3>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
              <div className="bg-gradient-to-r from-blue-500 to-blue-400 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min((stats.total_checks / 10000) * 100, 100)}%` }}></div>
            </div>
            <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
              <span>{stats.total_checks.toLocaleString()} checks used</span>
              <span>10,000 limit</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
