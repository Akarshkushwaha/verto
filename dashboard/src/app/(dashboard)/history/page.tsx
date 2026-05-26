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
    <div className="space-y-6">
      <div className="flex justify-between items-end pb-4 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Deploy History</h1>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search checks..." 
            className="w-full bg-transparent border border-white/10 rounded-md py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-white/20 transition-all placeholder:text-slate-600"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/10 rounded-md text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-all">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5 text-xs text-slate-500">
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Repository</th>
                <th className="p-3 font-medium">Commit</th>
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {loading ? (
                [1, 2, 3, 4].map(i => (
                  <tr key={i}>
                    <td colSpan={5} className="p-3">
                      <div className="h-6 bg-white/5 rounded animate-pulse" />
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
                      <td className="p-3">
                        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium ${
                          check.status === 'success' ? 'badge-safe' : 
                          check.status === 'failed' ? 'badge-danger' : 'badge-caution'
                        }`}>
                          {check.status === 'success' ? <ShieldCheck className="w-3.5 h-3.5" /> : 
                           check.status === 'failed' ? <XCircle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                          {check.status.charAt(0).toUpperCase() + check.status.slice(1)}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium text-white flex items-center gap-2">
                          {check.repo_name}
                          <span className="text-slate-500 font-mono text-xs">#{check.pr_number}</span>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-slate-400">
                        {check.commit_sha.substring(0, 7)}
                      </td>
                      <td className="p-3 text-slate-400">
                        {new Date(check.created_at).toLocaleString()}
                      </td>
                      <td className="p-3 text-right">
                        {expandedId === check.id ? 
                          <ChevronUp className="w-4 h-4 text-slate-500 inline-block" /> : 
                          <ChevronDown className="w-4 h-4 text-slate-500 inline-block group-hover:text-white transition-colors" />}
                      </td>
                    </tr>
                    
                    {/* Expanded Details Row */}
                    {expandedId === check.id && (
                      <tr className="bg-white/5 border-b border-white/5">
                        <td colSpan={5} className="p-4">
                          <div className="space-y-3 max-w-4xl">
                            {check.results?.map((r: any, idx: number) => (
                              <div key={idx} className="flex gap-4">
                                <div className="mt-0.5">
                                  {r.status === 'safe' ? <ShieldCheck className="w-4 h-4 text-emerald-500" /> : 
                                   r.status === 'danger' ? <XCircle className="w-4 h-4 text-rose-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                                </div>
                                <div>
                                  <div className="font-medium text-white text-sm">{r.check_name}</div>
                                  <div className="text-slate-400 text-sm mt-0.5">{r.details?.finding || 'No details provided.'}</div>
                                </div>
                              </div>
                            ))}
                            {(!check.results || check.results.length === 0) && (
                              <div className="text-sm text-slate-500 italic">No detailed results found.</div>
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
