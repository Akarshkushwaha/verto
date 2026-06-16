"use client";

import React, { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, XCircle, Search, Filter, ChevronDown, ChevronUp, Activity, Clock } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';

export default function HistoryPage() {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const { getToken } = useAuth();

  useEffect(() => {
    async function fetchData() {
      try {
        const token = await getToken();
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${API_URL}/api/checks`, { headers });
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
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Deploy History</h1>
          <p className="text-sm text-gray-500 mt-1">Review past deployment checks and their results.</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search checks by repo or commit..." 
            className="w-full bg-white border border-gray-200 rounded-lg py-2.5 pl-9 pr-4 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-gray-400 shadow-sm"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:text-gray-900 hover:border-gray-300 transition-all font-medium shadow-sm">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Repository</th>
                <th className="px-5 py-3.5">Commit</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {loading ? (
                [1, 2, 3, 4].map(i => (
                  <tr key={i}>
                    <td colSpan={5} className="px-5 py-4">
                      <div className="h-6 bg-gray-50 rounded-lg animate-pulse w-full" />
                    </td>
                  </tr>
                ))
              ) : checks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-3">
                        <Clock className="w-6 h-6 text-gray-300" />
                      </div>
                      <p className="text-sm font-medium text-gray-500">No deploy checks found.</p>
                      <p className="text-xs text-gray-400 mt-1">Checks will appear here once a PR is opened.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                checks.map((check: any) => (
                  <React.Fragment key={check.id}>
                    <tr 
                      className="hover:bg-gray-50/80 transition-colors cursor-pointer group"
                      onClick={() => toggleExpand(check.id)}
                    >
                      <td className="px-5 py-3.5">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                          check.status === 'success' ? 'badge-safe' : 
                          check.status === 'failed' ? 'badge-danger' : 'badge-caution'
                        }`}>
                          {check.status === 'success' ? <ShieldCheck className="w-3.5 h-3.5" /> : 
                           check.status === 'failed' ? <XCircle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                          {check.status === 'success' ? 'Safe' : check.status === 'failed' ? 'Blocked' : 'Pending'}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-gray-900 flex items-center gap-2">
                          {check.repo_name}
                          <span className="text-gray-400 font-mono text-xs font-normal">#{check.pr_number}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-gray-500 text-xs">
                        {check.commit_sha.substring(0, 7)}
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs">
                        {new Date(check.created_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {expandedId === check.id ? 
                          <ChevronUp className="w-4 h-4 text-gray-400 inline-block" /> : 
                          <ChevronDown className="w-4 h-4 text-gray-300 inline-block group-hover:text-gray-500 transition-colors" />}
                      </td>
                    </tr>
                    
                    {/* Expanded Details Row */}
                    {expandedId === check.id && (
                      <tr className="bg-gray-50/50">
                        <td colSpan={5} className="px-6 py-5">
                          <div className="space-y-3 max-w-4xl">
                            {check.results?.map((r: any, idx: number) => (
                              <div key={idx} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-lg shadow-sm">
                                <div className="mt-0.5 flex-shrink-0">
                                  {r.status === 'safe' ? <ShieldCheck className="w-5 h-5 text-emerald-500" /> : 
                                   r.status === 'danger' ? <XCircle className="w-5 h-5 text-red-500" /> : <AlertTriangle className="w-5 h-5 text-amber-500" />}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900 text-sm">{r.check_name}</div>
                                  <div className="text-gray-500 text-sm mt-1 leading-relaxed">{r.details?.finding || 'No details provided.'}</div>
                                </div>
                              </div>
                            ))}
                            {(!check.results || check.results.length === 0) && (
                              <div className="text-sm text-gray-400 italic p-4">No detailed results found.</div>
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
