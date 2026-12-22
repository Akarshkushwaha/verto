"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { signalLabel, signalOf, type DeployCheck } from "@/lib/checks";

const FILTERS = [
  ["all", "All"],
  ["success", "Got through"],
  ["failed", "Held"],
  ["other", "Pending or error"],
] as const;
type Filter = (typeof FILTERS)[number][0];

function History() {
  const api = useApi();
  const openParam = Number(useSearchParams().get("open")) || null;
  const [checks, setChecks] = useState<DeployCheck[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [openId, setOpenId] = useState<number | null>(openParam);

  useEffect(() => {
    (async () => {
      try {
        const res = await api("/api/checks?limit=100");
        if (!res.ok) throw new Error("API error");
        setChecks(await res.json());
        setState("ready");
      } catch {
        setState("error");
      }
    })();
  }, [api]);

  // Arriving from the overview: bring the chosen check into view.
  useEffect(() => {
    if (state === "ready" && openParam) document.getElementById(`check-${openParam}`)?.scrollIntoView({ block: "nearest" });
  }, [state, openParam]);

  const q = query.trim().toLowerCase();
  const visible = checks.filter((c) => {
    const matchesQuery = !q || c.repo_name?.toLowerCase().includes(q) || c.commit_sha?.toLowerCase().startsWith(q) || String(c.pr_number) === q.replace("#", "");
    const matchesFilter = filter === "all" || (filter === "other" ? !["success", "failed"].includes(c.status) : c.status === filter);
    return matchesQuery && matchesFilter;
  });

  return (
    <>
      <h1 className="display text-[clamp(34px,4.6vw,56px)]">History</h1>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <input
          id="history-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          aria-label="Search checks" placeholder="Repository, commit or PR number"
          className="field sm:!w-[320px]"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {FILTERS.map(([id, label]) => (
            <button
              key={id} type="button" onClick={() => setFilter(id)} aria-pressed={filter === id}
              className={`min-h-11 rounded-md px-3.5 text-[15px] font-semibold ${filter === id ? "bg-ink text-paper" : "bg-panel hover:underline"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-7 border-t-2 border-ink">
        {state === "loading" && [1, 2, 3, 4, 5].map((i) => <li key={i} className="skeleton my-3 h-14" />)}
        {state === "error" && <li className="py-14 text-[17px]">The Verto API didn&apos;t answer. Reload the page to try again.</li>}
        {state === "ready" && visible.length === 0 && (
          <li className="py-14">
            <p className="wide text-[22px]">{checks.length === 0 ? "No checks yet" : "Nothing matches"}</p>
            <p className="mt-1 text-muted">{checks.length === 0 ? "Open a pull request on a connected repository and it will show up here." : "Try another search or a different filter."}</p>
          </li>
        )}
        {visible.map((c) => {
          const open = openId === c.id;
          return (
            <li key={c.id} id={`check-${c.id}`} className="border-b border-rule">
              <button
                type="button" onClick={() => setOpenId(open ? null : c.id)} aria-expanded={open}
                className="grid min-h-[72px] w-full grid-cols-[18px_minmax(0,1fr)_auto_20px] items-center gap-x-4 py-3 text-left hover:bg-panel md:grid-cols-[18px_100px_minmax(0,1fr)_100px_170px_52px_20px]"
              >
                <span className="lamp !h-[18px] !w-[18px]" data-s={signalOf(c)} />
                <span className="hidden font-bold md:block">{signalLabel(c)}</span>
                <span className="min-w-0">
                  <span className="block truncate font-bold">{c.repo_name} <span className="font-medium text-muted">#{c.pr_number}</span></span>
                  <span className="block text-[15px] text-muted md:hidden">{signalLabel(c)}, {new Date(c.created_at).toLocaleDateString()}</span>
                </span>
                <span className="code hidden text-[14px] text-muted md:block">{c.commit_sha?.slice(0, 7)}</span>
                <span className="hidden text-[15px] text-muted md:block">{new Date(c.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span>
                <span className="tnum text-right text-[24px] font-extrabold tracking-tight">{c.confidence_score ?? ""}</span>
                <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              {open && <Details check={c} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** The eight checks for one pull request, drawn as stops on a line. Problems come first. */
function Details({ check }: { check: DeployCheck }) {
  const order = { danger: 0, caution: 1, safe: 2 };
  const results = [...(check.results ?? [])].sort((a, b) => order[a.status] - order[b.status]);
  return (
    <div className="drop-in pb-9 pt-3 md:pl-[34px]">
      {check.summary_text && <p className="max-w-[72ch] text-[18px] font-medium leading-relaxed">{check.summary_text}</p>}
      {results.length === 0 && <p className="text-muted">{check.status === "error" ? "This check didn't finish. Close and reopen the pull request to run it again." : check.status === "pending" ? "Still checking. Reload in a moment." : "No detailed results were stored for this check."}</p>}
      <ol className="mt-6">
        {results.map((r, i) => (
          <li key={`${r.check_name}-${i}`} className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-x-4 pb-6 last:pb-0">
            {i < results.length - 1 && <span className="absolute bottom-0 left-[10px] top-4 w-2 bg-ink" aria-hidden="true" />}
            <span className="relative grid h-7 w-7 place-items-center rounded-full border-[5px] border-ink bg-paper"><span className="lamp !h-3 !w-3" data-s={r.status} /></span>
            <div className="min-w-0 pt-0.5">
              <h3 className="font-bold">{r.check_name}</h3>
              <p className="max-w-[72ch] text-[15px] text-muted [overflow-wrap:anywhere]">{r.details?.finding || "No details provided."}</p>
              {r.status !== "safe" && r.details?.recommendation && (
                <p className="mt-2 max-w-[72ch] rounded-md bg-panel px-4 py-3 text-[15px] [overflow-wrap:anywhere]"><strong>Fix: </strong>{r.details.recommendation}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function HistoryPage() {
  return <Suspense><History /></Suspense>;
}
