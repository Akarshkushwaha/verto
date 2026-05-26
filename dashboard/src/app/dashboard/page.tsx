"use client";

import { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, XCircle, Activity, ChevronRight, GitPullRequest } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [stats, setStats] = useState({ total_checks: 0, safe_count: 0, danger_count: 0 });
  const [recentChecks, setRecentChecks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        
        const [statsRes, checksRes] = await Promise.all([
          fetch(`${API_URL}/api/stats`),
          fetch(`${API_URL}/api/checks`)
        ]);

        if (statsRes.ok) setStats(await statsRes.json());
        if (checksRes.ok) {
          const checks = await checksRes.json();
          setRecentChecks(checks.slice(0, 5)); // Just show top 5 on dashboard
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Overview</h1>
        </div>
      </div>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" /> Total Checks
          </h3>
          <p className="text-3xl font-bold text-gray-900">
            {loading ? <span className="animate-pulse opacity-50">--</span> : stats.total_checks}
          </p>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Safe
          </h3>
          <p className="text-3xl font-bold text-gray-900">
            {loading ? <span className="animate-pulse opacity-50">--</span> : stats.safe_count}
          </p>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-gray-500 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" /> Blocked
          </h3>
          <p className="text-3xl font-bold text-gray-900">
            {loading ? <span className="animate-pulse opacity-50">--</span> : stats.danger_count}
          </p>
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="glass-card p-0 mt-8 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-900">Recent Checks</h2>
          <Link href="/history" className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors">
            View all →
          </Link>
        </div>
        
        {loading ? (
          <div className="p-5 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 bg-gray-100 rounded-md animate-pulse" />
            ))}
          </div>
        ) : recentChecks.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
              <GitPullRequest className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-gray-900 font-medium">No recent checks found</p>
            <p className="text-gray-500 text-sm mt-1">Deploy checks will appear here automatically.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentChecks.map((check: any) => (
              <Link 
                href={`/history`}
                key={check.id} 
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group cursor-pointer table-row"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-md border ${
                    check.status === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 
                    check.status === 'failed' ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-gray-100 border-gray-200 text-gray-500'
                  }`}>
                    {check.status === 'success' ? <ShieldCheck className="w-4 h-4" /> : 
                     check.status === 'failed' ? <XCircle className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-gray-900 text-sm font-medium flex items-center gap-2">
                      {check.repo_name}
                      <span className="text-gray-400 font-mono text-xs font-normal">#{check.pr_number}</span>
                    </h4>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex gap-1">
                    {(check.results || []).slice(0, 5).map((r: any, idx: number) => (
                      <div key={idx} className={`w-1.5 h-1.5 rounded-full ${
                        r.status === 'safe' ? 'bg-emerald-500' : 
                        r.status === 'danger' ? 'bg-rose-500' : 'bg-amber-500'
                      }`} title={r.check_name} />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400 font-mono w-20 text-right group-hover:text-gray-600 transition-colors">
                    {check.commit_sha.substring(0, 7)}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-600 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
