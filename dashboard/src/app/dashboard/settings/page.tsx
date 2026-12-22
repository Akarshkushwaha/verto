"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Trash2, X } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { ENGINES } from "@/lib/checks";
import { AiKeyPanel, type AiKey, type AiProvider } from "@/components/AiKeyPanel";
import { IncidentsPanel } from "@/components/IncidentsPanel";

type RuleInput = { name: string; regex_pattern: string; failure_level: string };
type Rule = RuleInput & { id: number };
type Integration = "slack" | "discord" | "vercel";

const INSTALL_URL = process.env.NEXT_PUBLIC_GITHUB_APP_INSTALL_URL || "https://github.com/apps/verto-deploy-checker";
const NO_RULE: RuleInput = { name: "", regex_pattern: "", failure_level: "danger" };

const TEMPLATES: (RuleInput & { desc: string })[] = [
  { name: "No AWS Access Keys", regex_pattern: "AKIA[0-9A-Z]{16}", failure_level: "danger", desc: "Holds leaked AWS credentials" },
  { name: "No Stripe Secret Keys", regex_pattern: "sk_live_[0-9a-zA-Z]{24}", failure_level: "danger", desc: "Holds leaked Stripe production keys" },
  { name: "No Debugger Statements", regex_pattern: "\\bdebugger\\s*;", failure_level: "danger", desc: "Keeps breakpoints out of production" },
  { name: "No Console Logs", regex_pattern: "console\\.log", failure_level: "caution", desc: "Warns about leftover debug prints" },
  { name: "Flag FIXME Comments", regex_pattern: "FIXME", failure_level: "caution", desc: "Warns about unfinished work" },
];

const INTEGRATIONS: { id: Integration; name: string; desc: string; hint: string }[] = [
  { id: "slack", name: "Slack", desc: "Posts a summary to a channel after each check.", hint: "Create an incoming webhook in Slack and paste its URL." },
  { id: "discord", name: "Discord", desc: "Posts a summary to a channel after each check.", hint: "Create a webhook in your channel's integration settings." },
  { id: "vercel", name: "Vercel", desc: "Compares new variables with your production environment.", hint: "Verto reads the names of your production variables to compare them with the pull request." },
];

export default function SettingsPage() {
  const api = useApi();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [rules, setRules] = useState<Rule[]>([]);
  const [newRule, setNewRule] = useState<RuleInput>(NO_RULE);
  const [adding, setAdding] = useState(false);
  const [savingChecks, setSavingChecks] = useState(false);
  const [disabled, setDisabled] = useState<string[]>([]);
  const [savedDisabled, setSavedDisabled] = useState<string[]>([]);
  const [integrations, setIntegrations] = useState({
    slack_webhook_url: null as string | null,
    discord_webhook_url: null as string | null,
    vercel_access_token: null as string | null,
    vercel_project_id: null as string | null,
    has_installation: false,
    installation_count: 0,
    llm: null as AiKey | null,
    llm_providers: [] as AiProvider[],
  });
  const [form, setForm] = useState({ slack_webhook_url: "", discord_webhook_url: "", vercel_access_token: "", vercel_project_id: "" });
  const [editing, setEditing] = useState<Integration | null>(null);
  const [savingIntegration, setSavingIntegration] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const linked = integrations.has_installation;
  const say = (ok: boolean, text: string) => setNotice({ ok, text });

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    (async () => {
      try {
        const [rulesRes, integRes] = await Promise.all([api("/api/rules"), api("/api/integrations")]);
        if (rulesRes.ok) setRules(await rulesRes.json());
        if (!integRes.ok) throw new Error();
        {
          const data = await integRes.json();
          setIntegrations((prev) => ({ ...prev, ...data }));
          setDisabled(data.disabled_checks || []);
          setSavedDisabled(data.disabled_checks || []);
          setForm({
            slack_webhook_url: data.slack_webhook_url || "",
            discord_webhook_url: data.discord_webhook_url || "",
            vercel_access_token: data.vercel_access_token ? "hidden" : "",
            vercel_project_id: data.vercel_project_id || "",
          });
        }
      } catch {
        setFailed(true);
      } finally {
        setLoaded(true);
      }
    })();
  }, [api]);

  useEffect(() => {
    if (editing) dialog.current?.showModal();
    else dialog.current?.close();
  }, [editing]);

  const dirty = [...disabled].sort().join() !== [...savedDisabled].sort().join();

  const saveChecks = async () => {
    setSavingChecks(true);
    try {
      const res = await api("/api/check-config", { method: "PUT", body: { disabled_checks: disabled } });
      if (!res.ok) throw new Error();
      setSavedDisabled(disabled);
      say(true, "Checks saved. They apply from the next push.");
    } catch {
      say(false, "Your checks weren't saved. Try again.");
    } finally {
      setSavingChecks(false);
    }
  };

  const saveIntegration = async (disconnect = false) => {
    if (!editing) return;
    setSavingIntegration(true);
    const values = disconnect ? { slack_webhook_url: "", discord_webhook_url: "", vercel_access_token: "", vercel_project_id: "" } : form;
    const payload: Partial<typeof form> =
      editing === "slack" ? { slack_webhook_url: values.slack_webhook_url }
      : editing === "discord" ? { discord_webhook_url: values.discord_webhook_url }
      : { vercel_access_token: values.vercel_access_token, vercel_project_id: values.vercel_project_id };
    try {
      const res = await api("/api/integrations", { method: "POST", body: payload });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(typeof data.detail === "string" ? data.detail : "The connection wasn't saved. Check the values and try again.");
      }
      const stored = payload.vercel_access_token ? { ...payload, vercel_access_token: "hidden" } : payload;
      setIntegrations({ ...integrations, ...stored });
      setForm({ ...form, ...stored });
      say(true, disconnect ? "Disconnected." : "Connection saved.");
    } catch (err) {
      say(false, err instanceof Error ? err.message : "The connection wasn't saved.");
    } finally {
      setEditing(null);
      setSavingIntegration(false);
    }
  };

  const addRule = async ({ name, regex_pattern, failure_level }: RuleInput) => {
    try {
      const res = await api("/api/rules", { method: "POST", body: { name, regex_pattern, failure_level } });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return say(false, typeof data.detail === "string" ? data.detail : "The rule wasn't added. Check the regex.");
      }
      const rule = await res.json();
      setRules((prev) => [...prev, rule]);
      setNewRule(NO_RULE);
      setAdding(false);
      say(true, `Added "${name}".`);
    } catch {
      say(false, "The rule wasn't added. Try again.");
    }
  };

  const deleteRule = async (id: number) => {
    try {
      const res = await api(`/api/rules/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setRules((prev) => prev.filter((r) => r.id !== id));
    } catch {
      say(false, "The rule wasn't deleted. Try again.");
    }
  };

  const isConnected = (id: Integration) => Boolean(id === "vercel" ? integrations.vercel_access_token : integrations[`${id}_webhook_url`]);
  const current = INTEGRATIONS.find((i) => i.id === editing);

  return (
    <>
      <h1 className="display text-[clamp(34px,4.6vw,56px)]">Settings</h1>

      <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-x-6">
        {[["#checks", "Checks"], ["#rules", "Your own rules"], ["#connections", "Connections"], ["#ai-key-panel", "Your AI key"], ["#incidents", "Incident memory"]].map(([href, name]) => (
          <a key={href} href={href} className="link flex min-h-11 items-center">{name}</a>
        ))}
      </nav>

      {!loaded && <p role="status" className="mt-6 text-muted">Loading your settings. After a quiet spell the server can take up to a minute to wake up.</p>}

      {failed && (
        <div role="alert" className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-panel p-6">
          <p className="max-w-[56ch] font-semibold">The Verto API didn&apos;t answer, so your settings, including your AI key, can&apos;t be shown yet.</p>
          <button type="button" onClick={() => window.location.reload()} className="btn">Try again</button>
        </div>
      )}

      {loaded && !failed && !linked && (
        <div className="on-livery mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-livery p-6 text-coal">
          <div>
            <p className="wide text-[22px]">Connect a repository first</p>
            <p className="max-w-[56ch]">Checks, rules, incidents and your AI key belong to a GitHub installation. If you just installed the app, reload this page.</p>
          </div>
          <Link href="/setup" className="btn btn-coal">Connect GitHub</Link>
        </div>
      )}

      <div className="mt-11 grid gap-x-16 gap-y-14 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="space-y-14">
          <section id="checks" className="scroll-mt-6">
            <h2 className="wide text-[24px]">Checks</h2>
            <p className="mt-1.5 text-muted">Pull a lever to switch a check on or off for your pull requests.</p>
            <ul className="mt-4 border-t-2 border-ink">
              {ENGINES.map((e) => (
                <li key={e.id} className="border-b border-rule">
                  <label htmlFor={`check-${e.id}`} className="flex cursor-pointer items-center justify-between gap-5 py-3.5">
                    <span><span className="block font-bold">{e.name}</span><span className="block text-[15px] text-muted">{e.desc}</span></span>
                    <input
                      id={`check-${e.id}`} type="checkbox" className="lever" disabled={!linked}
                      checked={!disabled.includes(e.id)}
                      onChange={() => setDisabled((p) => (p.includes(e.id) ? p.filter((x) => x !== e.id) : [...p, e.id]))}
                    />
                  </label>
                </li>
              ))}
            </ul>
            <button type="button" onClick={saveChecks} disabled={!linked || savingChecks || !dirty} className="btn mt-5">
              {savingChecks ? "Saving" : dirty ? "Save checks" : "Checks are saved"}
            </button>
          </section>

          <section id="rules" className="scroll-mt-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="wide text-[24px]">Your own rules</h2>
              {linked && <button type="button" onClick={() => setAdding(!adding)} className="link min-h-11">{adding ? "Cancel" : "Add a rule"}</button>}
            </div>
            <p className="mt-1.5 max-w-[60ch] text-muted">
              A rule is a regular expression that runs on every added line. Danger fails the commit status; caution only warns. Test patterns on{" "}
              <a href="https://regex101.com" target="_blank" rel="noreferrer" className="link">regex101.com</a>.
            </p>

            {adding && (
              <div className="drop-in mt-5 rounded-lg bg-panel p-5">
                <form onSubmit={(e) => { e.preventDefault(); addRule(newRule); }} className="grid gap-4 sm:grid-cols-2">
                  <label htmlFor="rule-name" className="font-semibold">Name
                    <input id="rule-name" required value={newRule.name} onChange={(e) => setNewRule({ ...newRule, name: e.target.value })} className="field mt-1.5 font-normal" placeholder="No TODO comments" />
                  </label>
                  <label htmlFor="rule-level" className="font-semibold">When it matches
                    <select id="rule-level" value={newRule.failure_level} onChange={(e) => setNewRule({ ...newRule, failure_level: e.target.value })} className="field mt-1.5 font-normal">
                      <option value="danger">Danger: fail the status</option>
                      <option value="caution">Caution: warn only</option>
                    </select>
                  </label>
                  <label htmlFor="rule-regex" className="font-semibold sm:col-span-2">Regular expression
                    <input id="rule-regex" required value={newRule.regex_pattern} onChange={(e) => setNewRule({ ...newRule, regex_pattern: e.target.value })} className="field code mt-1.5 font-normal" placeholder="TODO\b" />
                  </label>
                  <button type="submit" className="btn justify-self-start">Save rule</button>
                </form>
                <h3 className="mt-7 font-bold">Or start from one of these</h3>
                <ul className="mt-2">
                  {TEMPLATES.map((t) => (
                    <li key={t.name} className="flex items-center justify-between gap-4 border-t border-rule py-3">
                      <span className="grid min-w-0 grid-cols-[14px_minmax(0,1fr)] gap-x-3">
                        <span className="lamp mt-1.5" data-s={t.failure_level} />
                        <span><span className="block font-semibold">{t.name}</span><span className="block text-[15px] text-muted">{t.desc}</span></span>
                      </span>
                      <button type="button" onClick={() => addRule(t)} className="link min-h-11 flex-none" aria-label={`Add ${t.name}`}>Add</button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ul className="mt-4 border-t-2 border-ink">
              {rules.length === 0 && <li className="py-4 text-muted">No rules yet.</li>}
              {rules.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-4 border-b border-rule py-3">
                  <span className="grid min-w-0 grid-cols-[14px_minmax(0,1fr)] gap-x-3">
                    <span className="lamp mt-1.5" data-s={r.failure_level} title={r.failure_level} />
                    <span className="min-w-0"><span className="block font-bold">{r.name}</span><code className="code block truncate text-[14px] text-muted">{r.regex_pattern}</code></span>
                  </span>
                  <button type="button" onClick={() => deleteRule(r.id)} className="grid h-11 w-11 flex-none place-items-center rounded-md hover:bg-panel hover:text-stop" aria-label={`Delete ${r.name}`}><Trash2 className="h-[18px] w-[18px]" /></button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-14">
          <section id="connections" className="scroll-mt-6">
            <h2 className="wide text-[24px]">Connections</h2>
            <ul className="mt-4 border-t-2 border-ink">
              <li className="flex items-center justify-between gap-4 border-b border-rule py-3.5">
                <span>
                  <span className="flex items-center gap-2.5 font-bold"><span className="lamp" data-s={linked ? "safe" : undefined} />GitHub App</span>
                  <span className="block text-[15px] text-muted">{linked ? `${integrations.installation_count} linked ${integrations.installation_count === 1 ? "installation" : "installations"}` : "Not linked yet"}</span>
                </span>
                <a href={INSTALL_URL} target="_blank" rel="noopener noreferrer" className="link flex min-h-11 items-center">{linked ? "Manage" : "Install"}</a>
              </li>
              {INTEGRATIONS.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-4 border-b border-rule py-3.5">
                  <span>
                    <span className="flex items-center gap-2.5 font-bold"><span className="lamp" data-s={isConnected(i.id) ? "safe" : undefined} />{i.name}</span>
                    <span className="block text-[15px] text-muted">{i.desc}</span>
                  </span>
                  <button type="button" onClick={() => setEditing(i.id)} className="link min-h-11 flex-none" aria-label={`${isConnected(i.id) ? "Change" : "Connect"} ${i.name}`}>{isConnected(i.id) ? "Change" : "Connect"}</button>
                </li>
              ))}
            </ul>
          </section>
          <div id="ai-key-panel" className="scroll-mt-6">{integrations.llm_providers.length > 0 && (
            <AiKeyPanel enabled={linked} providers={integrations.llm_providers} saved={integrations.llm} onSaved={(llm) => setIntegrations((prev) => ({ ...prev, llm }))} say={say} />
          )}</div>
          <div id="incidents" className="scroll-mt-6"><IncidentsPanel enabled={linked} /></div>
        </div>
      </div>

      <dialog ref={dialog} onClose={() => setEditing(null)} aria-labelledby="connect-title" className="m-auto w-[min(500px,calc(100vw-32px))] rounded-lg border-2 border-ink bg-paper p-6 text-ink backdrop:bg-black/60 sm:p-8">
        {current && (
          <form onSubmit={(e) => { e.preventDefault(); saveIntegration(); }}>
            <div className="flex items-start justify-between gap-4">
              <h2 id="connect-title" className="display text-[30px]">Connect {current.name}</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="-mr-2 -mt-2 grid h-11 w-11 place-items-center rounded-md hover:bg-panel"><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-2 text-muted">{current.hint}</p>
            <div className="mt-6 grid gap-4">
              {current.id === "vercel" ? (
                <>
                  <label htmlFor="vercel-token" className="font-semibold">Access token
                    <input id="vercel-token" type="password" autoComplete="off" required value={form.vercel_access_token} onChange={(e) => setForm({ ...form, vercel_access_token: e.target.value })} className="field mt-1.5 font-normal" />
                  </label>
                  <label htmlFor="vercel-project" className="font-semibold">Project ID
                    <input id="vercel-project" required value={form.vercel_project_id} onChange={(e) => setForm({ ...form, vercel_project_id: e.target.value })} className="field code mt-1.5 font-normal" placeholder="prj_..." />
                  </label>
                </>
              ) : (
                <label htmlFor="webhook" className="font-semibold">Webhook URL
                  <input
                    id="webhook" type="url" required className="field mt-1.5 font-normal"
                    value={form[`${current.id}_webhook_url`]}
                    onChange={(e) => setForm({ ...form, [`${current.id}_webhook_url`]: e.target.value })}
                    placeholder={current.id === "slack" ? "https://hooks.slack.com/services/..." : "https://discord.com/api/webhooks/..."}
                  />
                </label>
              )}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              <button type="submit" disabled={savingIntegration} className="btn">{savingIntegration ? "Saving" : "Save connection"}</button>
              {isConnected(current.id) && <button type="button" onClick={() => saveIntegration(true)} disabled={savingIntegration} className="link min-h-11">Disconnect</button>}
            </div>
          </form>
        )}
      </dialog>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center">
        {notice && (
          <p className="drop-in flex items-center gap-3 rounded-md bg-coal px-5 py-3.5 font-semibold text-white shadow-xl ring-1 ring-white/20">
            <span className="lamp" data-s={notice.ok ? "safe" : "danger"} />{notice.text}
          </p>
        )}
      </div>
    </>
  );
}
