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
          <h1 className="text-2xl font-bold text-white tracking-tight">Deploy History</h1>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search checks by repo or commit..." 
            className="w-full bg-black/50 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-gray-500 shadow-sm"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#16181D] border border-white/10 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-[#1A1C23] transition-all font-medium shadow-sm">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-black/40 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <th className="p-4">Status</th>
                <th className="p-4">Repository</th>
                <th className="p-4">Commit</th>
                <th className="p-4">Date</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm bg-transparent">
              {loading ? (
                [1, 2, 3, 4].map(i => (
                  <tr key={i}>
                    <td colSpan={5} className="p-4">
                      <div className="h-6 bg-[#1A1C23] rounded animate-pulse w-full" />
                    </td>
                  </tr>
                ))
              ) : checks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-500">
                    No history found.
                  </td>
                </tr>
              ) : (
                checks.map((check: any) => (
                  <React.Fragment key={check.id}>
                    <tr 
                      className="hover:bg-white/5 transition-colors cursor-pointer group table-row"
                      onClick={() => toggleExpand(check.id)}
                    >
                      <td className="p-4">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                          check.status === 'success' ? 'badge-safe' : 
                          check.status === 'failed' ? 'badge-danger' : 'badge-caution'
                        }`}>
                          {check.status === 'success' ? <ShieldCheck className="w-3.5 h-3.5" /> : 
                           check.status === 'failed' ? <XCircle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                          {check.status.charAt(0).toUpperCase() + check.status.slice(1)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-white flex items-center gap-2">
                          {check.repo_name}
                          <span className="text-gray-500 font-mono text-xs font-normal">#{check.pr_number}</span>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-gray-400">
                        {check.commit_sha.substring(0, 7)}
                      </td>
                      <td className="p-4 text-gray-400">
                        {new Date(check.created_at).toLocaleString()}
                      </td>
                      <td className="p-4 text-right">
                        {expandedId === check.id ? 
                          <ChevronUp className="w-5 h-5 text-gray-500 inline-block" /> : 
                          <ChevronDown className="w-5 h-5 text-gray-500 inline-block group-hover:text-gray-300 transition-colors" />}
                      </td>
                    </tr>
                    
                    {/* Expanded Details Row */}
                    {expandedId === check.id && (
                      <tr className="bg-black/40 border-b border-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
                        <td colSpan={5} className="p-6 pl-8">
                          <div className="space-y-4 max-w-4xl">
                            {check.results?.map((r: any, idx: number) => (
                              <div key={idx} className="flex gap-4 p-4 bg-[#16181D] border border-white/10 rounded-lg shadow-sm">
                                <div className="mt-0.5">
                                  {r.status === 'safe' ? <ShieldCheck className="w-5 h-5 text-[#00E676]" /> : 
                                   r.status === 'danger' ? <XCircle className="w-5 h-5 text-[#FF3366]" /> : <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-200 text-sm">{r.check_name}</div>
                                  <div className="text-gray-400 text-sm mt-1 leading-relaxed">{r.details?.finding || 'No details provided.'}</div>
                                </div>
                              </div>
                            ))}
                            {(!check.results || check.results.length === 0) && (
                              <div className="text-sm text-gray-500 italic p-4">No detailed results found.</div>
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
