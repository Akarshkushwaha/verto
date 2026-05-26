"use client";

import React, { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, XCircle, Search, Filter, History as HistoryIcon, ChevronDown, ChevronUp, Activity } from 'lucide-react';

export default function HistoryPage() {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${API_URL}/api/checks`);
        if (res.ok) {
          setChecks(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch history:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <HistoryIcon className="w-8 h-8 text-cyan-400" />
            Deployment History
          </h1>
          <p className="text-slate-400 mt-2">Comprehensive log of all pre-deployment checks.</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search by repo, PR, or commit..." 
            className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-slate-600"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-black/20 text-xs uppercase tracking-wider text-slate-500">
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Repository / PR</th>
                <th className="p-4 font-medium">Commit</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [1, 2, 3, 4].map(i => (
                  <tr key={i}>
                    <td colSpan={5} className="p-4">
                      <div className="h-8 bg-white/5 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : checks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-500">
                    No history found.
                  </td>
                </tr>
              ) : (
                checks.map((check: any) => (
                  <React.Fragment key={check.id}>
                    <tr 
                      className="hover:bg-white/5 transition-colors cursor-pointer group"
                      onClick={() => toggleExpand(check.id)}
                    >
                      <td className="p-4">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                          check.status === 'success' ? 'badge-safe' : 
                          check.status === 'failed' ? 'badge-danger' : 'badge-caution'
                        }`}>
                          {check.status === 'success' ? <ShieldCheck className="w-3.5 h-3.5" /> : 
                           check.status === 'failed' ? <XCircle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                          {check.status.toUpperCase()}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-white">{check.repo_name}</div>
                        <div className="text-sm text-slate-500">PR #{check.pr_number}</div>
                      </td>
                      <td className="p-4 font-mono text-sm text-slate-400">
                        {check.commit_sha.substring(0, 7)}
                      </td>
                      <td className="p-4 text-sm text-slate-400">
                        {new Date(check.created_at).toLocaleString()}
                      </td>
                      <td className="p-4 text-right">
                        {expandedId === check.id ? 
                          <ChevronUp className="w-5 h-5 text-slate-500 inline-block" /> : 
                          <ChevronDown className="w-5 h-5 text-slate-500 inline-block group-hover:text-cyan-400 transition-colors" />}
                      </td>
                    </tr>
                    
                    {/* Expanded Details Row */}
                    {expandedId === check.id && (
                      <tr className="bg-black/40 border-b border-white/5">
                        <td colSpan={5} className="p-6">
                          <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-cyan-400" /> Check Engine Results
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {check.results?.map((r: any, idx: number) => (
                              <div key={idx} className="bg-white/5 border border-white/5 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-slate-200">{r.check_name}</span>
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                                    r.status === 'safe' ? 'bg-emerald-500/20 text-emerald-400' : 
                                    r.status === 'danger' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                                  }`}>
                                    {r.status.toUpperCase()}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-400">{r.details?.finding || 'No details provided.'}</p>
                              </div>
                            ))}
                            {(!check.results || check.results.length === 0) && (
                              <div className="col-span-2 text-sm text-slate-500 italic">No detailed results found.</div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
