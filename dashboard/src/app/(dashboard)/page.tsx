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
      <div className="flex justify-between items-end pb-4 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Overview</h1>
        </div>
      </div>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <Activity className="w-4 h-4" /> Total Checks
          </h3>
          <p className="text-3xl font-semibold text-white">
            {loading ? <span className="animate-pulse opacity-50">--</span> : stats.total_checks}
          </p>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> Safe
          </h3>
          <p className="text-3xl font-semibold text-white">
            {loading ? <span className="animate-pulse opacity-50">--</span> : stats.safe_count}
          </p>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500" /> Blocked
          </h3>
          <p className="text-3xl font-semibold text-white">
            {loading ? <span className="animate-pulse opacity-50">--</span> : stats.danger_count}
          </p>
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="glass-card p-0 mt-8 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-lg font-medium text-white">Recent Checks</h2>
          <Link href="/history" className="text-sm text-slate-400 hover:text-white transition-colors">
            View all →
          </Link>
        </div>
        
        {loading ? (
          <div className="p-5 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 bg-white/5 rounded-md animate-pulse" />
            ))}
          </div>
        ) : recentChecks.length === 0 ? (
          <div className="text-center py-16 border-t border-white/5">
            <GitPullRequest className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No recent checks found.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {recentChecks.map((check: any) => (
              <Link 
                href={`/history`}
                key={check.id} 
                className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-md border ${
                    check.status === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 
                    check.status === 'failed' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-slate-500/10 border-slate-500/20 text-slate-400'
                  }`}>
                    {check.status === 'success' ? <ShieldCheck className="w-4 h-4" /> : 
                     check.status === 'failed' ? <XCircle className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-medium flex items-center gap-2">
                      {check.repo_name}
                      <span className="text-slate-500 font-mono">#{check.pr_number}</span>
                    </h4>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex gap-1.5">
                    {(check.results || []).slice(0, 5).map((r: any, idx: number) => (
                      <div key={idx} className={`w-1.5 h-1.5 rounded-full ${
                        r.status === 'safe' ? 'bg-emerald-500' : 
                        r.status === 'danger' ? 'bg-rose-500' : 'bg-amber-500'
                      }`} title={r.check_name} />
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 font-mono w-20 text-right">
                    {check.commit_sha.substring(0, 7)}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
