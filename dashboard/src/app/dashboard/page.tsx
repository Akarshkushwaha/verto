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

          // Calculate pass rate (safe) for each engine
          let envTotal = 0, envSafe = 0;
          let dbTotal = 0, dbSafe = 0;
          let perfTotal = 0, perfSafe = 0;

          allChecks.forEach((c: any) => {
            (c.results || []).forEach((r: any) => {
              if (r.check_name.includes('Env')) {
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
    <div className="space-y-8">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {user?.firstName ? `Welcome back, ${user.firstName} 👋` : 'Dashboard'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Here&apos;s what&apos;s happening across your repositories.</p>
        </div>
        <Link href="/dashboard/history" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
          <Clock className="w-4 h-4" /> View Full History
        </Link>
      </div>

      {/* ── Stat Cards (Bento Grid) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Checks */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Checks</span>
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
              <Activity className="w-4.5 h-4.5 text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-100 rounded-lg h-9 w-14 inline-block" /> : stats.total_checks}
          </p>
          <p className="text-xs text-gray-400 mt-1.5">All time</p>
        </div>

        {/* Safe Deploys */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Safe Deploys</span>
            <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-100 rounded-lg h-9 w-14 inline-block" /> : stats.safe_count}
          </p>
          <p className="text-xs text-emerald-600 mt-1.5 font-medium">✓ Passed all checks</p>
        </div>

        {/* Blocked */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Blocked</span>
            <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-4.5 h-4.5 text-red-500" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-100 rounded-lg h-9 w-14 inline-block" /> : stats.danger_count}
          </p>
          <p className="text-xs text-red-500 mt-1.5 font-medium">Issues detected</p>
        </div>

        {/* Safe Rate */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Safe Rate</span>
            <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-4.5 h-4.5 text-violet-600" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-gray-900 tracking-tight">
            {loading ? <span className="animate-pulse bg-gray-100 rounded-lg h-9 w-14 inline-block" /> : `${safeRate}%`}
          </p>
          <div className="mt-2.5 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-violet-500 to-violet-400 rounded-full transition-all duration-1000 ease-out" style={{ width: `${safeRate}%` }} />
          </div>
        </div>
      </div>

      {/* ── Main Content Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Checks — takes 2 columns */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Recent Checks</h2>
            <Link href="/dashboard/history" className="text-xs text-blue-600 hover:text-blue-700 font-semibold transition-colors">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-14 bg-gray-50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : recentChecks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <div className="w-14 h-14 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center mb-4">
                <GitPullRequest className="w-7 h-7 text-gray-400" />
              </div>
              <p className="font-semibold text-gray-900 mb-1">No checks yet</p>
              <p className="text-sm text-gray-500 max-w-xs">
                Install the Verto GitHub App on your repo and open a pull request to see checks here.
              </p>
              <Link href="/dashboard/settings" className="mt-4 inline-flex items-center gap-1.5 text-sm text-blue-600 font-semibold hover:text-blue-700">
                Go to Settings <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentChecks.map((check) => (
                <Link
                  href="/dashboard/history"
                  key={check.id}
                  className="flex items-center justify-between px-6 py-3.5 hover:bg-gray-50/80 transition-colors group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      check.status === 'success'
                        ? 'bg-emerald-50 text-emerald-600'
                        : check.status === 'failed'
                        ? 'bg-red-50 text-red-500'
                        : 'bg-gray-50 text-gray-500'
                    }`}>
                      {check.status === 'success' ? <CheckCircle2 className="w-4 h-4" /> :
                       check.status === 'failed' ? <XCircle className="w-4 h-4" /> :
                       <Activity className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900 truncate">{check.repo_name}</span>
                        <span className="text-xs text-gray-400 font-mono flex-shrink-0">#{check.pr_number}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-xs text-gray-400">{check.commit_sha?.substring(0, 7)}</span>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-400">{new Date(check.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="flex gap-1">
                      {(check.results || []).slice(0, 5).map((r: any, idx: number) => (
                        <div key={idx} title={r.check_name} className={`w-2 h-2 rounded-full ${
                          r.status === 'safe' ? 'bg-emerald-400' :
                          r.status === 'danger' ? 'bg-red-400' : 'bg-amber-400'
                        }`} />
                      ))}
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          {/* Check breakdown */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Check Breakdown</h3>
            </div>
            <div className="space-y-4">
              {checkBreakdown.map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-xs text-gray-600 font-medium">{item.label}</span>
                    <span className="text-xs font-semibold text-gray-900">{item.pct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-1000 ease-out`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-900">Quick Actions</h3>
            </div>
            <div className="space-y-1">
              {[
                { label: 'Configure checks', href: '/dashboard/settings', icon: '⚙️' },
                { label: 'View full history', href: '/dashboard/history', icon: '📋' },
                { label: 'Go to homepage', href: '/', icon: '🏠' },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <span>{item.icon}</span>
                  {item.label}
                  <ChevronRight className="w-3.5 h-3.5 ml-auto text-gray-300" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
