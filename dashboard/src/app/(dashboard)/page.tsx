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
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Activity className="w-8 h-8 text-emerald-400" />
            Verto Command Center
          </h1>
          <p className="text-slate-400 mt-2">Real-time overview of your deployment health.</p>
        </div>
      </div>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 stat-card-violet delay-100 animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-1">Total PRs Scanned</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-bold text-white">
                  {loading ? <span className="animate-pulse">--</span> : stats.total_checks}
                </p>
              </div>
            </div>
            <div className="p-3 bg-violet-500/10 rounded-lg">
              <Activity className="w-6 h-6 text-violet-400" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 stat-card-emerald delay-200 animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-1">Safe to Deploy</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-bold text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                  {loading ? <span className="animate-pulse">--</span> : stats.safe_count}
                </p>
              </div>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 stat-card-rose delay-300 animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-1">Blocked / Danger</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-bold text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.3)]">
                  {loading ? <span className="animate-pulse">--</span> : stats.danger_count}
                </p>
              </div>
            </div>
            <div className="p-3 bg-rose-500/10 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="glass-card p-6 delay-400 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Recent Deploy Checks</h2>
          <Link href="/history" className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : recentChecks.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-white/10 rounded-xl bg-black/20">
            <GitPullRequest className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No recent checks found.</p>
            <p className="text-sm text-slate-500 mt-1">Connect your GitHub App to start analyzing PRs.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentChecks.map((check: any) => (
              <Link 
                href={`/history`}
                key={check.id} 
                className="flex items-center justify-between p-4 bg-black/20 hover:bg-white/5 border border-white/5 rounded-xl transition-all group table-row cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${
                    check.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 
                    check.status === 'failed' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                  }`}>
                    {check.status === 'success' ? <ShieldCheck className="w-5 h-5" /> : 
                     check.status === 'failed' ? <XCircle className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="text-white font-medium flex items-center gap-2">
                      {check.repo_name}
                      <span className="text-xs text-slate-500 font-mono">#{check.pr_number}</span>
                    </h4>
                    <p className="text-sm text-slate-400 mt-0.5 font-mono">
                      {check.commit_sha.substring(0, 7)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {/* Tiny dots representing individual check results */}
                    {(check.results || []).slice(0, 5).map((r: any, idx: number) => (
                      <div key={idx} className={`w-3 h-3 rounded-full border border-[#151c2c] ${
                        r.status === 'safe' ? 'bg-emerald-400' : 
                        r.status === 'danger' ? 'bg-rose-400' : 'bg-amber-400'
                      }`} title={r.check_name} />
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 w-24 text-right">
                    {new Date(check.created_at).toLocaleDateString()}
                  </span>
                  <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-emerald-400 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
