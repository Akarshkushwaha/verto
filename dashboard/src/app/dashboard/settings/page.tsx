"use client";

import { Settings, Code, MessageSquare, Plus, CheckCircle2, Trash2, X, GitBranch, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_URL } from '@/lib/api';
import Link from 'next/link';
import { IncidentsPanel } from '@/components/IncidentsPanel';

const CHECK_ENGINES = [
  { id: 'env_var', name: 'Env Var Validator', desc: 'New env var references must exist in Vercel or .env.example.' },
  { id: 'db_migration', name: 'Database Migration Classifier', desc: 'Flags destructive or table-locking schema changes.' },
  { id: 'rollback', name: 'Rollback Plan Verifier', desc: 'New migrations must ship a working downgrade.' },
  { id: 'performance', name: 'N+1 Query Detector', desc: 'Database calls inside loops, with an AI-suggested fix.' },
  { id: 'config_archaeology', name: 'Config Archaeology', desc: 'Scores config changes using git history and recorded incidents.' },
  { id: 'custom_rules', name: 'Custom Rules', desc: 'Your regex rules below.' },
  { id: 'infra_diff', name: 'Infrastructure Diff Scanner', desc: 'Terraform, Docker, CI and deploy config changes.' },
  { id: 'traffic_window', name: 'Deploy Window Check', desc: 'Warns on Friday evening and weekend merges.' },
];

const RECOMMENDED_RULES = [
  { name: 'No AWS Access Keys', regex_pattern: 'AKIA[0-9A-Z]{16}', failure_level: 'danger', desc: 'Blocks leaked AWS credentials' },
  { name: 'No Stripe Secret Keys', regex_pattern: 'sk_live_[0-9a-zA-Z]{24}', failure_level: 'danger', desc: 'Blocks leaked Stripe production keys' },
  { name: 'No Debugger Statements', regex_pattern: '\\bdebugger\\s*;', failure_level: 'danger', desc: 'Prevents rogue breakpoints in production' },
  { name: 'No Console Logs', regex_pattern: 'console\\.log', failure_level: 'caution', desc: 'Warns about leftover debug prints' },
  { name: 'Flag FIXME Comments', regex_pattern: 'FIXME', failure_level: 'caution', desc: 'Warns about unresolved technical debt' },
];

export default function SettingsPage() {
  const { getToken } = useAuth();
  const [stats, setStats] = useState({ total_checks: 0 });
  const [rules, setRules] = useState<any[]>([]);
  const [newRule, setNewRule] = useState({ name: '', regex_pattern: '', failure_level: 'danger' });
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [isSavingEngine, setIsSavingEngine] = useState(false);
  const [engineSaved, setEngineSaved] = useState(false);
  const [disabledChecks, setDisabledChecks] = useState<string[]>([]);

  const [integrations, setIntegrations] = useState({
    slack_webhook_url: null as string | null,
    discord_webhook_url: null as string | null,
    vercel_access_token: null as string | null,
    vercel_project_id: null as string | null,
    has_installation: false as boolean,
    installation_count: 0 as number
  });
  
  const [activeModal, setActiveModal] = useState<'slack' | 'discord' | 'vercel' | null>(null);
  const [integrationForm, setIntegrationForm] = useState({
    slack_webhook_url: '',
    discord_webhook_url: '',
    vercel_access_token: '',
    vercel_project_id: ''
  });
  const [isSavingIntegration, setIsSavingIntegration] = useState(false);

  const handleToggleCheck = (id: string) => {
    setDisabledChecks((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]);
  };

  const handleSaveEngine = async () => {
    setIsSavingEngine(true);
    try {
      const token = await getToken();
      const res = await fetch(`${API_URL}/api/check-config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ disabled_checks: disabledChecks }),
      });
      if (res.ok) {
        setEngineSaved(true);
        setTimeout(() => setEngineSaved(false), 2000);
      }
    } finally {
      setIsSavingEngine(false);
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const token = await getToken();
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
                const [statsRes, rulesRes, integRes] = await Promise.all([
          fetch(`${API_URL}/api/stats`, { headers }),
          fetch(`${API_URL}/api/rules`, { headers }),
          fetch(`${API_URL}/api/integrations`, { headers })
        ]);
        if (statsRes.ok) setStats(await statsRes.json());
        if (rulesRes.ok) setRules(await rulesRes.json());
        if (integRes.ok) {
          const data = await integRes.json();
          setIntegrations(data);
          setDisabledChecks(data.disabled_checks || []);
          setIntegrationForm({
            slack_webhook_url: data.slack_webhook_url || '',
            discord_webhook_url: data.discord_webhook_url || '',
            vercel_access_token: data.vercel_access_token ? 'hidden' : '',
            vercel_project_id: data.vercel_project_id || ''
          });
        }
      } catch (err) {}
    }
    fetchData();
  }, []);

  const handleSaveIntegration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingIntegration(true);
    try {
      const token = await getToken();
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
            
      const payload: any = {};
      if (activeModal === 'slack') payload.slack_webhook_url = integrationForm.slack_webhook_url;
      if (activeModal === 'discord') payload.discord_webhook_url = integrationForm.discord_webhook_url;
      if (activeModal === 'vercel') {
        payload.vercel_access_token = integrationForm.vercel_access_token;
        payload.vercel_project_id = integrationForm.vercel_project_id;
      }

      const res = await fetch(`${API_URL}/api/integrations`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIntegrations({
          ...integrations,
          ...payload
        });
        setActiveModal(null);
      }
    } catch (err) {
      console.error(err);
    }
    setIsSavingIntegration(false);
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getToken();
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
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
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickAddRule = async (ruleTemplate: { name: string, regex_pattern: string, failure_level: string, desc?: string }) => {
    try {
      const token = await getToken();
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
            
      const { desc, ...payload } = ruleTemplate;
      
      const res = await fetch(`${API_URL}/api/rules`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const rule = await res.json();
        setRules(prev => [...prev, rule]);
        alert(`Rule "${ruleTemplate.name}" added successfully!`);
      } else {
        const errData = await res.text();
        console.error("Failed to add rule:", errData);
        alert(`Failed to add rule: ${errData}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(`Network error: ${err.message}`);
    }
  };

  const handleDeleteRule = async (id: number) => {
    try {
      const token = await getToken();
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
            const res = await fetch(`${API_URL}/api/rules/${id}`, { method: 'DELETE', headers });
      if (res.ok) {
        setRules(rules.filter(r => r.id !== id));
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-6 relative">
      {/* Modals */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                {activeModal === 'slack' && 'Configure Slack Webhook'}
                {activeModal === 'discord' && 'Configure Discord Webhook'}
                {activeModal === 'vercel' && 'Configure Vercel Sync'}
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveIntegration} className="p-5 space-y-4">
              
              {activeModal === 'slack' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Slack Webhook URL</label>
                  <input 
                    type="url" 
                    required 
                    value={integrationForm.slack_webhook_url} 
                    onChange={e => setIntegrationForm({...integrationForm, slack_webhook_url: e.target.value})} 
                    className="w-full text-sm bg-white border border-gray-300 text-gray-900 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500/20 px-3 py-2.5 placeholder-gray-400" 
                    placeholder="https://hooks.slack.com/services/T000/B000/XXX" 
                  />
                  <p className="text-xs text-gray-500 mt-2">Verto will send a rich summary to this channel whenever a PR is analyzed.</p>
                </div>
              )}

              {activeModal === 'discord' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Discord Webhook URL</label>
                  <input 
                    type="url" 
                    required 
                    value={integrationForm.discord_webhook_url} 
                    onChange={e => setIntegrationForm({...integrationForm, discord_webhook_url: e.target.value})} 
                    className="w-full text-sm bg-white border border-gray-300 text-gray-900 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500/20 px-3 py-2.5 placeholder-gray-400" 
                    placeholder="https://discord.com/api/webhooks/123/abc" 
                  />
                  <p className="text-xs text-gray-500 mt-2">Create a webhook in your Discord channel integrations settings.</p>
                </div>
              )}

              {activeModal === 'vercel' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Vercel Access Token</label>
                    <input 
                      type="password" 
                      required 
                      value={integrationForm.vercel_access_token} 
                      onChange={e => setIntegrationForm({...integrationForm, vercel_access_token: e.target.value})} 
                      className="w-full text-sm bg-white border border-gray-300 text-gray-900 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500/20 px-3 py-2.5 placeholder-gray-400" 
                      placeholder={integrations.vercel_access_token ? "••••••••••••••••" : "vrc_xxxxxxxxxxx"} 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Vercel Project ID</label>
                    <input 
                      type="text" 
                      required 
                      value={integrationForm.vercel_project_id} 
                      onChange={e => setIntegrationForm({...integrationForm, vercel_project_id: e.target.value})} 
                      className="w-full text-sm bg-white border border-gray-300 text-gray-900 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500/20 px-3 py-2.5 placeholder-gray-400" 
                      placeholder="prj_xxxxxxxxxxx" 
                    />
                    <p className="text-xs text-gray-500 mt-2">Verto uses this to read your production environment variables to verify against your PR diffs securely.</p>
                  </div>
                </>
              )}

              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={isSavingIntegration} className="btn-primary disabled:opacity-70 flex items-center gap-2">
                  {isSavingIntegration ? 'Saving...' : 'Save Integration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                    <p className="text-xs text-gray-500 mt-0.5">{integrations.has_installation ? `Linked installations: ${integrations.installation_count}` : 'Not linked yet'}</p>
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
              <div className={`flex items-center justify-between p-4 ${integrations.slack_webhook_url ? "bg-gray-50/50 border-gray-100" : "border-gray-200 border-dashed"} rounded-lg transition-colors`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${integrations.slack_webhook_url ? "bg-[#E01E5A]/10" : "bg-[#E01E5A]/5 opacity-60"}`}>
                    <MessageSquare className="w-5 h-5 text-[#E01E5A]" />
                  </div>
                  <div>
                    <h3 className={`text-sm font-semibold flex items-center gap-2 ${integrations.slack_webhook_url ? "text-gray-900" : "text-gray-400"}`}>
                      Slack Webhook
                      {integrations.slack_webhook_url && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 font-semibold">
                          Connected
                        </span>
                      )}
                    </h3>
                    <p className={`text-xs mt-0.5 ${integrations.slack_webhook_url ? "text-gray-500" : "text-gray-400"}`}>
                      {integrations.slack_webhook_url ? "Sending alerts to workspace" : "Not connected"}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal('slack')}
                  className={`text-xs px-3 py-1.5 border bg-white rounded-lg transition-all font-medium shadow-sm ${integrations.slack_webhook_url ? "text-gray-500 hover:text-gray-700 border-gray-200 hover:bg-gray-50" : "text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300 flex items-center gap-1.5"}`}>
                  {integrations.slack_webhook_url ? "Configure" : <><Plus className="w-3.5 h-3.5" /> Connect</>}
                </button>
              </div>

              {/* Discord */}
              <div className={`flex items-center justify-between p-4 ${integrations.discord_webhook_url ? "bg-gray-50/50 border-gray-100" : "border-gray-200 border-dashed"} rounded-lg transition-colors`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${integrations.discord_webhook_url ? "bg-[#5865F2]/10" : "bg-[#5865F2]/5 opacity-60"}`}>
                    <MessageSquare className="w-5 h-5 text-[#5865F2]" />
                  </div>
                  <div>
                    <h3 className={`text-sm font-semibold flex items-center gap-2 ${integrations.discord_webhook_url ? "text-gray-900" : "text-gray-400"}`}>
                      Discord Webhook
                      {integrations.discord_webhook_url && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 font-semibold">
                          Connected
                        </span>
                      )}
                    </h3>
                    <p className={`text-xs mt-0.5 ${integrations.discord_webhook_url ? "text-gray-500" : "text-gray-400"}`}>
                      {integrations.discord_webhook_url ? "Sending alerts to channel" : "Not connected"}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal('discord')}
                  className={`text-xs px-3 py-1.5 border bg-white rounded-lg transition-all font-medium shadow-sm ${integrations.discord_webhook_url ? "text-gray-500 hover:text-gray-700 border-gray-200 hover:bg-gray-50" : "text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300 flex items-center gap-1.5"}`}>
                  {integrations.discord_webhook_url ? "Configure" : <><Plus className="w-3.5 h-3.5" /> Connect</>}
                </button>
              </div>

              {/* Vercel */}
              <div className={`flex items-center justify-between p-4 ${integrations.vercel_access_token ? "bg-gray-50/50 border-gray-100" : "border-gray-200 border-dashed"} rounded-lg transition-colors`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${integrations.vercel_access_token ? "bg-gray-900" : "bg-gray-100 opacity-60"}`}>
                    <svg className={`w-5 h-5 ${integrations.vercel_access_token ? "text-white" : "text-gray-500"}`} viewBox="0 0 76 65" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor"/></svg>
                  </div>
                  <div>
                    <h3 className={`text-sm font-semibold flex items-center gap-2 ${integrations.vercel_access_token ? "text-gray-900" : "text-gray-400"}`}>
                      Vercel Environment Sync
                      {integrations.vercel_access_token && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 font-semibold">
                          Connected
                        </span>
                      )}
                    </h3>
                    <p className={`text-xs mt-0.5 ${integrations.vercel_access_token ? "text-gray-500" : "text-gray-400"}`}>
                      Sync production env vars
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveModal('vercel')}
                  className={`text-xs px-3 py-1.5 border bg-white rounded-lg transition-all font-medium shadow-sm ${integrations.vercel_access_token ? "text-gray-500 hover:text-gray-700 border-gray-200 hover:bg-gray-50" : "text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300 flex items-center gap-1.5"}`}>
                  {integrations.vercel_access_token ? "Configure" : <><Plus className="w-3.5 h-3.5" /> Connect</>}
                </button>
              </div>
            </div>
          </div>
          
          {/* Check Engine Config */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">Check Engine Config</h2>
            <p className="text-xs text-gray-500 mb-5">Choose which check engines run on your pull requests.</p>
            
            <div className="space-y-1">
              {CHECK_ENGINES.map((check) => (
                <div key={check.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="mt-0.5">
                    <input
                      id={`check-${check.id}`}
                      type="checkbox"
                      checked={!disabledChecks.includes(check.id)}
                      onChange={() => handleToggleCheck(check.id)}
                      disabled={!integrations.has_installation}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500/30 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label htmlFor={`check-${check.id}`} className="text-sm font-medium text-gray-900 cursor-pointer">{check.name}</label>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{check.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-5 border-t border-gray-100">
              <button 
                onClick={handleSaveEngine}
                disabled={isSavingEngine || engineSaved || !integrations.has_installation}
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
              {integrations.has_installation && (
                <button 
                  onClick={() => setIsAddingRule(!isAddingRule)}
                  className="text-xs flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> {isAddingRule ? "Cancel" : "Add Rule"}
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 mb-5">Define your own regex-based code checks for every PR.</p>

            {!integrations.has_installation ? (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center mt-4">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 text-orange-600 rounded-full mb-4">
                  <GitBranch className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Connect your repository first</h3>
                <p className="text-xs text-gray-600 mb-5 max-w-md mx-auto leading-relaxed">
                  Custom rules must be linked to a specific GitHub repository. Connect Verto to your GitHub account to get started. 
                  (If you modify settings directly on GitHub, simply return to this Verto tab and refresh the page to sync your changes.)
                </p>
                <Link href="/setup" className="inline-flex items-center justify-center gap-2 btn-primary px-6 py-2.5">
                  Connect GitHub Repository <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <>
                {isAddingRule && (
              <div className="space-y-6 mb-6">
              <form onSubmit={handleAddRule} className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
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
                    <option value="danger">Danger (fails the Verto status check)</option>
                    <option value="caution">Caution (Warns only)</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary w-full">Save Rule</button>
              </form>
              
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Or use a recommended template</h3>
                <div className="grid grid-cols-1 gap-3">
                  {RECOMMENDED_RULES.map((template, idx) => (
                    <div key={idx} className="bg-white border border-gray-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-300 transition-colors">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-gray-900">{template.name}</span>
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${template.failure_level === 'danger' ? 'badge-danger' : 'badge-caution'}`}>
                            {template.failure_level}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">{template.desc}</p>
                        <code className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded mt-1.5 inline-block font-mono">{template.regex_pattern}</code>
                      </div>
                      <button 
                        onClick={() => {
                          handleQuickAddRule(template);
                          setIsAddingRule(false);
                        }} 
                        className="text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0 sm:self-center"
                      >
                        Quick Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            )}

            {rules.length === 0 && !isAddingRule && (
              <div className="bg-gray-50 border border-gray-200 border-dashed rounded-lg p-6">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-900">No custom rules configured yet.</p>
                  <p className="text-xs text-gray-500 mt-1 mb-4">Click "Add Rule" to define a manual rule or pick a template.</p>
                  <button onClick={() => setIsAddingRule(true)} className="btn-primary text-xs px-4 py-2">Add your first rule</button>
                </div>
              </div>
            )}
            
            {rules.length > 0 && !isAddingRule && (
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
            </>
          )}
          </div>

          {/* How to add custom rules guide */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <Code className="w-4 h-4 text-blue-600" />
              How to write Custom Rules
            </h3>
            <div className="space-y-4 text-sm text-blue-800/80">
              <p>
                Verto uses <strong>Regular Expressions (Regex)</strong> to scan the <code className="bg-blue-100 px-1.5 py-0.5 rounded text-blue-900">newly added lines</code> of code in every Pull Request.
              </p>
              <div className="bg-white/60 rounded-lg p-4 border border-blue-100/50">
                <h4 className="font-semibold text-blue-900 mb-2">Example: Block "TODO" comments</h4>
                <p className="text-xs mb-2">If you want to prevent developers from merging code with unresolved <code className="bg-blue-100 px-1 py-0.5 rounded">TODO</code> comments, use:</p>
                <code className="block bg-slate-900 text-blue-300 p-2.5 rounded-lg font-mono text-xs shadow-inner">
                  TODO\b
                </code>
                <div className="text-xs mt-3 text-blue-700 space-y-1">
                  <p><strong>Danger level:</strong> Fails the Verto commit status. Make it a required check in branch protection to block merges.</p>
                  <p><strong>Caution level:</strong> Reported as a warning; the status still passes.</p>
                </div>
              </div>
              <p className="text-xs">
                Need help? Use <a href="https://regex101.com" target="_blank" rel="noreferrer" className="text-blue-600 font-semibold hover:underline">regex101.com</a> to test your patterns before adding them.
              </p>
            </div>
          </div>
        </div>
        
        {/* Side Info Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <h3 className="text-sm font-semibold text-gray-900">Activity</h3>
            </div>
            <p className="text-xs text-gray-500">{stats.total_checks.toLocaleString()} pull request checks run so far.</p>
          </div>
          <IncidentsPanel enabled={integrations.has_installation} />
        </div>

      </div>
    </div>
  );
}
