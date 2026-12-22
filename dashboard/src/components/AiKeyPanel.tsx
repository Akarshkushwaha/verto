"use client";

import { useState } from "react";
import { useApi } from "@/lib/useApi";

export type AiProvider = { id: string; name: string; default_model: string; keys_url: string };
export type AiKey = { provider: string; model: string };

type Props = {
  enabled: boolean;
  providers: AiProvider[];
  saved: AiKey | null;
  onSaved: (key: AiKey | null) => void;
  say: (ok: boolean, text: string) => void;
};

/** Lets a user swap Verto's shared AI key for their own. The key is only ever sent, never read back. */
export function AiKeyPanel({ enabled, providers, saved, onSaved, say }: Props) {
  const api = useApi();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ provider: providers[0].id, api_key: "", model: "" });

  const chosen = providers.find((p) => p.id === form.provider) ?? providers[0];
  const savedName = providers.find((p) => p.id === saved?.provider)?.name;
  const keepsKey = saved?.provider === chosen.id;

  const toggle = () => {
    setForm({ provider: saved?.provider ?? providers[0].id, api_key: "", model: saved?.model ?? "" });
    setError("");
    setOpen(!open);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api("/api/llm", { method: "PUT", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(typeof data.detail === "string" ? data.detail : "The key wasn't saved. Check it and try again.");
      onSaved(data);
      setForm({ ...form, api_key: "" });
      setOpen(false);
      say(true, "Your key works. Verto uses it from the next push.");
    } catch {
      setError("The Verto API didn't answer. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const res = await api("/api/llm", { method: "DELETE" });
      if (!res.ok) throw new Error();
      onSaved(null);
      setOpen(false);
      say(true, "Key removed. Verto is back on its shared key.");
    } catch {
      say(false, "The key wasn't removed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h2 className="wide text-[24px]">Your AI key</h2>
      <p className="mt-1.5 text-muted">
        Use your own key and a stronger model for clearer summaries and better fix suggestions. The checks and the verdict stay the same.
      </p>
      <div className="mt-4 flex items-center justify-between gap-4 border-b border-t-2 border-b-rule border-t-ink py-3.5">
        <span className="min-w-0">
          <span className="flex items-center gap-2.5 font-bold"><span className="lamp" data-s={saved ? "safe" : undefined} />{saved ? savedName : "Verto's shared key"}</span>
          <span className="block break-words text-[15px] text-muted">{saved ? saved.model : enabled ? "You haven't added your own key." : "Connect a repository first, then add your key here."}</span>
        </span>
        <button type="button" onClick={toggle} disabled={!enabled || busy} aria-expanded={open} className="link min-h-11 flex-none disabled:opacity-50">
          {open ? "Cancel" : saved ? "Change" : "Add a key"}
        </button>
      </div>

      {open && (
        <form onSubmit={save} className="drop-in mt-5 grid gap-4 rounded-lg bg-panel p-5">
          <label htmlFor="ai-provider" className="font-semibold">Provider
            <select id="ai-provider" value={form.provider} onChange={(e) => setForm({ provider: e.target.value, api_key: "", model: "" })} className="field mt-1.5 font-normal">
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <div>
            <label htmlFor="ai-key" className="font-semibold">API key</label>
            <input
              id="ai-key" type="password" autoComplete="off" required={!keepsKey} value={form.api_key}
              onChange={(e) => setForm({ ...form, api_key: e.target.value })}
              className="field code mt-1.5" placeholder={keepsKey ? "Leave empty to keep the saved key" : "Paste your key"}
            />
            <a href={chosen.keys_url} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block text-[15px]">Get a key from {chosen.name}</a>
          </div>
          <label htmlFor="ai-model" className="font-semibold">Model <span className="font-normal text-muted">(optional)</span>
            <input id="ai-model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="field code mt-1.5 font-normal" placeholder={chosen.default_model} autoComplete="off" spellCheck={false} />
          </label>
          <p className="text-[15px] text-muted">
            Verto sends one small test request, then stores the key encrypted. Check results and flagged code go to {chosen.name}, which may charge for usage.
          </p>
          {error && <p role="alert" className="flex items-start gap-2.5 font-semibold"><span className="lamp mt-1.5" data-s="danger" />{error}</p>}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="submit" disabled={busy} className="btn">{busy ? "Checking" : "Check and save"}</button>
            {saved && <button type="button" onClick={remove} disabled={busy} className="link min-h-11">Remove key</button>}
          </div>
        </form>
      )}
    </section>
  );
}
