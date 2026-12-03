"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { AlertOctagon, Trash2 } from "lucide-react";
import { API_URL } from "@/lib/api";

type Incident = {
  id: number;
  config_key: string;
  severity: "P0" | "P1" | "P2" | "P3";
  notes: string | null;
  repo_name: string | null;
  safe_min: number | null;
  safe_max: number | null;
  created_at: string;
};

const EMPTY = { config_key: "", severity: "P1", notes: "", repo_name: "", safe_min: "", safe_max: "" };

/** Incident memory for Config Archaeology: incidents raise the danger score of the key they name. */
export function IncidentsPanel({ enabled }: { enabled: boolean }) {
  const { getToken } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await getToken();
    return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
  }, [getToken]);

  useEffect(() => {
    if (!enabled) return;
    (async () => {
      const res = await fetch(`${API_URL}/api/incidents`, { headers: await authHeaders() });
      if (res.ok) setIncidents(await res.json());
    })().catch(() => {});
  }, [enabled, authHeaders]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = {
      config_key: form.config_key.trim().toUpperCase(),
      severity: form.severity,
      notes: form.notes,
      repo_name: form.repo_name.trim() || null,
      safe_min: form.safe_min === "" ? null : Number(form.safe_min),
      safe_max: form.safe_max === "" ? null : Number(form.safe_max),
    };
    try {
      const res = await fetch(`${API_URL}/api/incidents`, { method: "POST", headers: await authHeaders(), body: JSON.stringify(body) });
      if (res.ok) {
        const created = await res.json();
        setIncidents((prev) => [created, ...prev]);
        setForm(EMPTY);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(typeof data.detail === "string" ? data.detail : "Check the key (UPPER_SNAKE_CASE) and bounds.");
      }
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    const res = await fetch(`${API_URL}/api/incidents/${id}`, { method: "DELETE", headers: await authHeaders() });
    if (res.ok) setIncidents((prev) => prev.filter((i) => i.id !== id));
  };

  const input = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30";

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-1">
        <AlertOctagon className="w-4 h-4 text-rose-500" />
        <h2 className="text-sm font-semibold text-gray-900">Incident Memory</h2>
      </div>
      <p className="text-xs text-gray-500 mb-4">
        Record an outage caused by a config value. Future PRs that change that key get a higher danger score,
        and values outside the safe range are blocked.
      </p>

      {!enabled ? (
        <p className="text-xs text-gray-400">Connect a repository first.</p>
      ) : (
        <>
          <form onSubmit={submit} className="space-y-2 mb-4">
            <div className="grid grid-cols-3 gap-2">
              <input className={`${input} col-span-2 font-mono`} placeholder="DB_POOL_SIZE" required
                value={form.config_key} onChange={(e) => setForm({ ...form, config_key: e.target.value })} />
              <select className={input} value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                {["P0", "P1", "P2", "P3"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input className={input} type="number" step="any" placeholder="Safe min (optional)"
                value={form.safe_min} onChange={(e) => setForm({ ...form, safe_min: e.target.value })} />
              <input className={input} type="number" step="any" placeholder="Safe max (optional)"
                value={form.safe_max} onChange={(e) => setForm({ ...form, safe_max: e.target.value })} />
            </div>
            <input className={input} placeholder="Repository owner/name (blank = all repos)"
              value={form.repo_name} onChange={(e) => setForm({ ...form, repo_name: e.target.value })} />
            <textarea className={input} rows={2} placeholder="What happened? e.g. pool of 20 exhausted DB memory"
              value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button type="submit" disabled={saving} className="btn-primary text-xs disabled:opacity-60">
              {saving ? "Saving..." : "Record incident"}
            </button>
          </form>

          <div className="space-y-2">
            {incidents.length === 0 && <p className="text-xs text-gray-400">No incidents recorded.</p>}
            {incidents.map((i) => (
              <div key={i.id} className="flex items-start justify-between gap-2 p-2 rounded-lg border border-gray-100">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-gray-900">{i.config_key}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700">{i.severity}</span>
                    {(i.safe_min !== null || i.safe_max !== null) && (
                      <span className="text-[10px] text-gray-500">safe {i.safe_min ?? "-∞"}–{i.safe_max ?? "∞"}</span>
                    )}
                  </div>
                  {i.notes && <p className="text-xs text-gray-500 truncate">{i.notes}</p>}
                </div>
                <button onClick={() => remove(i.id)} className="text-gray-400 hover:text-red-500" aria-label="Delete incident">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
