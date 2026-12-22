"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { ENGINES, signalLabel, signalOf, type DeployCheck } from "@/lib/checks";

function headline(checks: DeployCheck[]): string {
  if (checks.length === 0) return "The line is quiet";
  const signal = signalOf(checks[0]);
  if (signal === "danger") return `#${checks[0].pr_number} is held at the signal`;
  if (checks[0].status === "error") return `The check on #${checks[0].pr_number} didn't finish`;
  if (signal === "pending") return `Checking #${checks[0].pr_number}`;
  let clear = 0;
  while (clear < checks.length && ["safe", "caution"].includes(signalOf(checks[clear]))) clear++;
  return clear > 1 ? `The last ${clear} got through` : `#${checks[0].pr_number} got through`;
}

export default function Dashboard() {
  const api = useApi();
  const [stats, setStats] = useState({ total_checks: 0, safe_count: 0, danger_count: 0 });
  const [checks, setChecks] = useState<DeployCheck[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    (async () => {
      try {
        const [statsRes, checksRes] = await Promise.all([api("/api/stats"), api("/api/checks")]);
        if (!statsRes.ok || !checksRes.ok) throw new Error("API error");
        setStats(await statsRes.json());
        setChecks(await checksRes.json());
        setState("ready");
      } catch {
        setState("error");
      }
    })();
  }, [api]);

  if (state === "error") {
    return (
      <div className="py-10">
        <h1 className="display text-[clamp(34px,4.6vw,56px)]">The board can&apos;t reach Verto</h1>
        <p className="mt-4 max-w-[52ch] text-[17px] text-muted">The Verto API didn&apos;t answer. Your checks still run on GitHub. Try again in a moment.</p>
        <button onClick={() => window.location.reload()} className="btn mt-6">Try again</button>
      </div>
    );
  }

  if (state === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading">
        <div className="skeleton h-14 max-w-xl" />
        <div className="skeleton mt-10 h-28" />
        <div className="skeleton mt-10 h-72" />
      </div>
    );
  }

  if (checks.length === 0) return <EmptyLine />;

  const decided = stats.safe_count + stats.danger_count;
  const strip = checks.slice(0, 24).reverse();
  const engines = ENGINES.map((e) => {
    const results = checks.flatMap((c) => c.results ?? []).filter((r) => r.check_name === e.name);
    const count = (s: string) => results.filter((r) => r.status === s).length;
    return { name: e.name, runs: results.length, danger: count("danger"), caution: count("caution") };
  }).sort((a, b) => b.danger - a.danger || b.caution - a.caution);
  const most = Math.max(1, ...engines.map((e) => e.danger + e.caution));

  return (
    <>
      <h1 className="display pull-in text-[clamp(34px,4.6vw,60px)]">{headline(checks)}</h1>

      {/* The recent line: oldest on the left, newest at the front of the train */}
      <section className="mt-10" aria-label={`Last ${strip.length} pull request checks`}>
        <div className="relative flex h-14 items-center justify-between gap-1">
          <span className="absolute inset-x-0 h-2.5 bg-ink" aria-hidden="true" />
          {strip.map((c, i) => (
            <Link
              key={c.id}
              href={`/dashboard/history?open=${c.id}`}
              title={`#${c.pr_number} in ${c.repo_name}: ${signalLabel(c)}`}
              aria-label={`#${c.pr_number} in ${c.repo_name}: ${signalLabel(c)}`}
              className={`pull-in group relative h-11 ${i < strip.length - 10 ? "hidden sm:flex" : "flex"} min-w-0 flex-1 items-center justify-center`}
              style={{ animationDelay: `${i * 28}ms`, maxWidth: 44 }}
            >
              <span className="grid aspect-square w-full max-w-7 place-items-center rounded-full border-[3px] border-ink bg-paper transition-transform group-hover:scale-125 sm:border-[5px]">
                <span className="lamp !h-[70%] !w-[70%]" data-s={signalOf(c)} />
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[15px] text-muted"><span>Older</span><span>Latest</span></div>
      </section>

      <dl className="mt-10 grid grid-cols-2 border-y-2 border-ink sm:grid-cols-4">
        {[
          ["Checks run", stats.total_checks.toLocaleString()],
          ["Got through", stats.safe_count.toLocaleString()],
          ["Held", stats.danger_count.toLocaleString()],
          ["Clear rate", decided ? `${Math.round((stats.safe_count / decided) * 100)}%` : "None yet"],
        ].map(([label, value], i) => (
          <div key={label} className={`flex flex-col-reverse justify-end py-5 ${i % 2 ? "border-l border-rule pl-5" : ""} ${i > 1 ? "border-t border-rule sm:border-t-0" : ""} ${i === 2 ? "sm:border-l sm:pl-5" : ""}`}>
            <dt className="mt-1.5 text-[15px] text-muted">{label}</dt>
            <dd className="display tnum text-[clamp(34px,4vw,52px)]">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-12 grid gap-12 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="wide text-[24px]">Latest arrivals</h2>
            <Link href="/dashboard/history" className="link">Full history</Link>
          </div>
          <ul className="mt-3 border-t-2 border-ink">
            {checks.slice(0, 7).map((c) => (
              <li key={c.id}>
                <Link href={`/dashboard/history?open=${c.id}`} className="grid min-h-16 grid-cols-[14px_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-rule py-2.5 hover:bg-panel">
                  <span className="lamp" data-s={signalOf(c)} />
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{c.repo_name} <span className="font-medium text-muted">#{c.pr_number}</span></span>
                    <span className="block truncate text-[15px] text-muted">
                      {signalLabel(c)}, {new Date(c.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                    </span>
                  </span>
                  <span className="tnum pr-1 text-[26px] font-extrabold tracking-tight">{c.confidence_score ?? ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="wide text-[24px]">What raised a signal</h2>
          <ul className="mt-3 border-t-2 border-ink pt-3">
            {engines.map((e) => (
              <li key={e.name} className="py-2.5">
                <div className="flex justify-between gap-4 text-[15px]">
                  <span className="font-semibold">{e.name}</span>
                  <span className="flex-none text-muted">{e.runs === 0 ? "No runs yet" : e.danger + e.caution === 0 ? "All clear" : [e.danger && `${e.danger} held`, e.caution && `${e.caution} caution`].filter(Boolean).join(", ")}</span>
                </div>
                <div className="mt-1.5 flex h-2.5 bg-panel" aria-hidden="true">
                  <span className="bg-[#ec2a1e]" style={{ width: `${(e.danger / most) * 100}%` }} />
                  <span className="bg-[#ffa50a]" style={{ width: `${(e.caution / most) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[15px] text-muted">From the latest {checks.length} checks</p>
        </section>
      </div>
    </>
  );
}

function EmptyLine() {
  return (
    <div className="py-4">
      <h1 className="display text-[clamp(34px,4.6vw,60px)]">The line is quiet</h1>
      <p className="mt-4 max-w-[50ch] text-[18px] text-muted">
        Install the GitHub App on a repository and open a pull request. It will pull in here a few seconds later.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/setup" className="btn">Connect a repository</Link>
        <Link href="/dashboard/settings" className="btn btn-line">Choose checks</Link>
      </div>
      <svg viewBox="0 0 1000 230" className="mt-12 w-full" aria-hidden="true">
        <path d="M0 60H240L370 190" fill="none" stroke="var(--rule)" strokeWidth="14" strokeLinejoin="round" />
        <path d="M0 190H1000" stroke="var(--ink)" strokeWidth="14" />
        <circle cx="880" cy="190" r="18" fill="var(--paper)" stroke="var(--ink)" strokeWidth="8" />
        <text x="880" y="150" textAnchor="middle" fontSize="24" fontWeight="800" fill="var(--ink)">Production</text>
        <path d="M600 183V150" stroke="var(--ink)" strokeWidth="8" />
        <rect x="576" y="34" width="48" height="122" rx="24" fill="#131311" stroke="var(--rule)" strokeWidth="2" />
        <circle cx="600" cy="60" r="13" fill="#3a3935" /><circle cx="600" cy="95" r="13" fill="#3a3935" /><circle cx="600" cy="130" r="13" fill="#3a3935" />
      </svg>
    </div>
  );
}
