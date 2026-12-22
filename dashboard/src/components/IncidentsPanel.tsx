"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useApi } from "@/lib/useApi";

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
  const api = useApi();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    (async () => {
      const res = await api("/api/incidents");
      if (res.ok) setIncidents(await res.json());
    })().catch(() => {});
  }, [enabled, api]);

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
      const res = await api("/api/incidents", { method: "POST", body });
      if (res.ok) {
        const created = await res.json();
        setIncidents((prev) => [created, ...prev]);
        setForm(EMPTY);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(typeof data.detail === "string" ? data.detail : "Check the key (UPPER_SNAKE_CASE) and the safe range.");
      }
    } catch {
      setError("The Verto API didn't answer. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      const res = await api(`/api/incidents/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setIncidents((prev) => prev.filter((i) => i.id !== id));
    } catch {
      setError("The incident wasn't deleted. Try again.");
    }
  };

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  return (
    <section>
      <h2 className="wide text-[24px]">Incident memory</h2>
      <p className="mt-1.5 text-muted">
        Record an outage caused by a config value. Later pull requests that touch that key score higher, and values outside the safe range are held.
      </p>

      {!enabled ? (
        <p className="mt-4 rounded-md bg-panel p-4">Connect a repository first.</p>
      ) : (
        <>
          <form onSubmit={submit} className="mt-5 grid grid-cols-2 gap-3">
            <label className="col-span-2 font-semibold" htmlFor="inc-key">Config key
              <input id="inc-key" className="field code mt-1.5 font-normal" placeholder="DB_POOL_SIZE" required value={form.config_key} onChange={set("config_key")} />
            </label>
            <label className="font-semibold" htmlFor="inc-min">Safe minimum
              <input id="inc-min" className="field mt-1.5 font-normal" type="number" step="any" placeholder="Optional" value={form.safe_min} onChange={set("safe_min")} />
            </label>
            <label className="font-semibold" htmlFor="inc-max">Safe maximum
              <input id="inc-max" className="field mt-1.5 font-normal" type="number" step="any" placeholder="Optional" value={form.safe_max} onChange={set("safe_max")} />
            </label>
            <label className="font-semibold" htmlFor="inc-sev">Severity
              <select id="inc-sev" className="field mt-1.5 font-normal" value={form.severity} onChange={set("severity")}>
                {["P0", "P1", "P2", "P3"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="font-semibold" htmlFor="inc-repo">Repository
              <input id="inc-repo" className="field mt-1.5 font-normal" placeholder="All of them" title="owner/name, or leave blank for all repositories" value={form.repo_name} onChange={set("repo_name")} />
            </label>
            <label className="col-span-2 font-semibold" htmlFor="inc-notes">What happened
              <textarea id="inc-notes" className="field mt-1.5 font-normal" rows={2} placeholder="A pool of 50 used up the database memory" value={form.notes} onChange={set("notes")} />
            </label>
            {error && <p role="alert" className="col-span-2 font-semibold text-stop">{error}</p>}
            <button type="submit" disabled={saving} className="btn col-span-2 justify-self-start">{saving ? "Saving" : "Record incident"}</button>
          </form>

          <ul className="mt-6 border-t-2 border-ink">
            {incidents.length === 0 && <li className="py-4 text-muted">No incidents recorded.</li>}
            {incidents.map((i) => (
              <li key={i.id} className="flex items-start justify-between gap-3 border-b border-rule py-3">
                <div className="min-w-0">
                  <p className="code truncate text-[14px] font-semibold">{i.config_key}</p>
                  <p className="text-[15px] text-muted">
                    {i.severity}{(i.safe_min !== null || i.safe_max !== null) && `, safe from ${i.safe_min ?? "any"} to ${i.safe_max ?? "any"}`}
                  </p>
                  {i.notes && <p className="text-[15px]">{i.notes}</p>}
                </div>
                <button type="button" onClick={() => remove(i.id)} className="grid h-11 w-11 flex-none place-items-center rounded-md hover:bg-panel hover:text-stop" aria-label={`Delete incident for ${i.config_key}`}>
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
