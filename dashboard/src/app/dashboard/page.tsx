"use client";

import { useEffect, useState } from 'react';
import { ShieldCheck, AlertTriangle, XCircle, Activity, ChevronRight, GitPullRequest, TrendingUp, Clock, CheckCircle2, ExternalLink, BarChart3, Zap } from 'lucide-react';
import Link from 'next/link';
import { useUser, useAuth } from '@clerk/nextjs';

export default function Dashboard() {
  const { user } = useUser();
  const { getToken } = useAuth();
  const [stats, setStats] = useState({ total_checks: 0, safe_count: 0, danger_count: 0 });
  const [recentChecks, setRecentChecks] = useState<any[]>([]);
  const [checkBreakdown, setCheckBreakdown] = useState<any[]>([
    { label: 'Config Archaeology Boundary', color: 'bg-rose-500', pct: 0 },
    { label: 'Env Validation', color: 'bg-emerald-500', pct: 0 },
    { label: 'DB Migration', color: 'bg-blue-500', pct: 0 },
    { label: 'N+1 Queries', color: 'bg-amber-500', pct: 0 },
  ]);
  const [loading, setLoading] = useState(true);

  const safeRate = stats.total_checks > 0 ? Math.round((stats.safe_count / stats.total_checks) * 100) : 0;

  useEffect(() => {
    async function fetchData() {
      try {
        const token = await getToken();
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const [statsRes, checksRes] = await Promise.all([
          fetch(`${API_URL}/api/stats`, { headers }),
          fetch(`${API_URL}/api/checks`, { headers })
        ]);
        if (statsRes.ok) setStats(await statsRes.json());
        if (checksRes.ok) {
          const allChecks = await checksRes.json();
          setRecentChecks(allChecks.slice(0, 6));

          let archTotal = 0, archSafe = 0;
          let envTotal = 0, envSafe = 0;
          let dbTotal = 0, dbSafe = 0;
          let perfTotal = 0, perfSafe = 0;

          allChecks.forEach((c: any) => {
            (c.results || []).forEach((r: any) => {
              if (r.check_name.includes('Archaeology') || r.check_name.includes('Config')) {
                archTotal++;
                if (r.status === 'safe') archSafe++;
              } else if (r.check_name.includes('Env')) {
                envTotal++;
                if (r.status === 'safe') envSafe++;
              } else if (r.check_name.includes('Database')) {
                dbTotal++;
                if (r.status === 'safe') dbSafe++;
              } else if (r.check_name.includes('Traffic') || r.check_name.includes('Performance')) {
                perfTotal++;
                if (r.status === 'safe') perfSafe++;
              }
            });
          });

          setCheckBreakdown([
            { label: 'Config Archaeology Boundary', color: 'bg-rose-500', pct: archTotal > 0 ? Math.round((archSafe / archTotal) * 100) : 100 },
            { label: 'Env Validation Pass Rate', color: 'bg-emerald-500', pct: envTotal > 0 ? Math.round((envSafe / envTotal) * 100) : 100 },
            { label: 'DB Migration Pass Rate', color: 'bg-blue-500', pct: dbTotal > 0 ? Math.round((dbSafe / dbTotal) * 100) : 100 },
            { label: 'Performance Checks Pass Rate', color: 'bg-amber-500', pct: perfTotal > 0 ? Math.round((perfSafe / perfTotal) * 100) : 100 },
          ]);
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
    <div className="space-y-8 relative">
      {/* ── Background Mesh (Optional since Layout might have it, but added to ensure consistency) ── */}
      <div className="mesh-bg">
        <div className="mesh-orb-1"></div>
        <div className="mesh-orb-2"></div>
        <div className="mesh-orb-3"></div>
      </div>

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            {user?.firstName ? `Welcome back, ${user.firstName} 👋` : 'Dashboard'}
          </h1>
          <p className="text-base text-gray-600 mt-2 font-medium">Here&apos;s what&apos;s happening across your repositories.</p>
        </div>
        <Link href="/dashboard/history" className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-gray-700 bg-white/60 backdrop-blur-md border border-white rounded-full hover:bg-white/90 hover:shadow-sm transition-all shadow-sm">
          <Clock className="w-4 h-4" /> View Full History
        </Link>
      </div>

      {/* ── Stat Cards (Bento Grid) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Checks */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total Checks</span>
            <div className="w-10 h-10 bg-blue-100/50 rounded-xl flex items-center justify-center border border-blue-200/50">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-200/50 rounded-lg h-10 w-16 inline-block" /> : stats.total_checks}
          </p>
          <p className="text-xs text-gray-400 mt-2 font-medium">All time</p>
        </div>

        {/* Safe Deploys */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Safe Deploys</span>
            <div className="w-10 h-10 bg-emerald-100/50 rounded-xl flex items-center justify-center border border-emerald-200/50">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-200/50 rounded-lg h-10 w-16 inline-block" /> : stats.safe_count}
          </p>
          <p className="text-xs text-emerald-600 mt-2 font-bold">✓ Passed all checks</p>
        </div>

        {/* Blocked */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Blocked</span>
            <div className="w-10 h-10 bg-red-100/50 rounded-xl flex items-center justify-center border border-red-200/50">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-200/50 rounded-lg h-10 w-16 inline-block" /> : stats.danger_count}
          </p>
          <p className="text-xs text-red-500 mt-2 font-bold">Issues detected</p>
        </div>

        {/* Safe Rate */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Safe Rate</span>
            <div className="w-10 h-10 bg-violet-100/50 rounded-xl flex items-center justify-center border border-violet-200/50">
              <TrendingUp className="w-5 h-5 text-violet-600" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-200/50 rounded-lg h-10 w-16 inline-block" /> : `${safeRate}%`}
          </p>
          <div className="mt-3 h-2 bg-gray-200/50 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-1000 ease-out" style={{ width: `${safeRate}%` }} />
          </div>
        </div>
      </div>

      {/* ── Main Content Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Checks — takes 2 columns */}
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="flex items-center justify-between px-8 py-5 border-b border-white/50 bg-white/30">
            <h2 className="text-base font-bold text-gray-900">Recent Checks</h2>
            <Link href="/dashboard/history" className="text-sm text-blue-600 hover:text-blue-700 font-bold transition-colors">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-16 bg-white/40 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentChecks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
              <div className="w-16 h-16 bg-white/50 border border-white rounded-2xl flex items-center justify-center mb-5 shadow-sm">
                <GitPullRequest className="w-8 h-8 text-gray-400" />
              </div>
              <p className="font-bold text-gray-900 text-lg mb-2">No checks yet</p>
              <p className="text-base text-gray-600 max-w-sm font-medium">
                Install the Verto GitHub App on your repo and open a pull request to see checks here.
              </p>
              <Link href="/dashboard/settings" className="mt-6 inline-flex items-center gap-2 px-6 py-2 bg-blue-50 text-blue-700 font-bold rounded-full hover:bg-blue-100 transition-colors">
                Go to Settings <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/40">
              {recentChecks.map((check) => (
                <Link
                  href="/dashboard/history"
                  key={check.id}
                  className="flex items-center justify-between px-8 py-5 hover:bg-white/60 transition-colors group"
                >
                  <div className="flex items-center gap-5 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                      check.status === 'success'
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        : check.status === 'failed'
                        ? 'bg-red-50 text-red-500 border-red-100'
                        : 'bg-gray-50 text-gray-500 border-gray-100'
                    }`}>
                      {check.status === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
                       check.status === 'failed' ? <XCircle className="w-5 h-5" /> :
                       <Activity className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-gray-900 truncate">{check.repo_name}</span>
                        <span className="text-xs text-gray-500 font-mono font-medium flex-shrink-0 bg-white/50 px-2 py-0.5 rounded-md border border-gray-100/50">#{check.pr_number}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono text-sm font-medium text-gray-500">{check.commit_sha?.substring(0, 7)}</span>
                        <span className="text-gray-300">·</span>
                        <span className="text-sm font-medium text-gray-500">{new Date(check.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="flex gap-1.5">
                      {(check.results || []).slice(0, 5).map((r: any, idx: number) => (
                        <div key={idx} title={r.check_name} className={`w-2.5 h-2.5 rounded-full shadow-sm border border-white/50 ${
                          r.status === 'safe' ? 'bg-emerald-400' :
                          r.status === 'danger' ? 'bg-red-400' : 'bg-amber-400'
                        }`} />
                      ))}
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-600 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Check breakdown */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white/60 p-2 rounded-lg shadow-sm border border-white">
                <BarChart3 className="w-5 h-5 text-gray-600" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Check Breakdown</h3>
            </div>
            <div className="space-y-5">
              {checkBreakdown.map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-700 font-medium">{item.label}</span>
                    <span className="text-sm font-bold text-gray-900">{item.pct}%</span>
                  </div>
                  <div className="h-2.5 bg-gray-200/50 rounded-full overflow-hidden shadow-inner">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-1000 ease-out`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="bg-white/60 p-2 rounded-lg shadow-sm border border-white">
                <Zap className="w-5 h-5 text-gray-600" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Quick Actions</h3>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Configure checks', href: '/dashboard/settings', icon: '⚙️' },
                { label: 'View full history', href: '/dashboard/history', icon: '📋' },
                { label: 'Go to homepage', href: '/', icon: '🏠' },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:bg-white/60 hover:shadow-sm transition-all"
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                  <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
