"use client";

import { useEffect, useRef } from "react";
import type { Signal } from "@/lib/checks";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#-/";

type Row = { pr: string; change: string; score: string; signal: Signal; word: string };

const PAGES: Row[][] = [
  [
    { pr: "#402", change: "Drop users.email", score: "40", signal: "danger", word: "Held" },
    { pr: "#401", change: "Fix button label", score: "100", signal: "safe", word: "Clear" },
    { pr: "#399", change: "Bump Terraform config", score: "75", signal: "caution", word: "Caution" },
    { pr: "#398", change: "Load orders in a loop", score: "40", signal: "danger", word: "Held" },
    { pr: "#396", change: "Add dark mode", score: "100", signal: "safe", word: "Clear" },
  ],
  [
    { pr: "#395", change: "Update docs", score: "100", signal: "safe", word: "Clear" },
    { pr: "#394", change: "Raise DB pool to 50", score: "40", signal: "danger", word: "Held" },
    { pr: "#391", change: "Add STRIPE_KEY", score: "40", signal: "danger", word: "Held" },
    { pr: "#390", change: "Speed up search", score: "100", signal: "safe", word: "Clear" },
    { pr: "#388", change: "Swap CI runner", score: "75", signal: "caution", word: "Caution" },
  ],
];

const COLS = [
  { key: "pr", len: 4 },
  { key: "change", len: 21 },
  { key: "score", len: 3 },
  { key: "word", len: 7 },
] as const;

const cellsOf = (r: Row) =>
  COLS.map((c) => (c.key === "score" ? r[c.key].padStart(c.len) : r[c.key].padEnd(c.len)).toUpperCase());

/** A split-flap board. Text is real at load; letters flip when the page of rows changes. */
export function DepartureBoard() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let page = 0, timer = 0, raf = 0, visible = false;

    const flipTo = (rows: Row[]) => {
      const jobs: { cell: HTMLElement; to: string; at: number }[] = [];
      const start = performance.now();
      rows.forEach((row, ri) => {
        const rowEl = el.querySelector<HTMLElement>(`[data-row="${ri}"]`)!;
        const lamp = rowEl.querySelector<HTMLElement>(".lamp")!;
        delete lamp.dataset.s;
        window.setTimeout(() => { lamp.dataset.s = row.signal; }, 1100 + ri * 160);
        const target = cellsOf(row).join("");
        rowEl.querySelectorAll<HTMLElement>(".flap").forEach((cell, ci) => {
          const to = target[ci];
          if (cell.textContent === to) return;
          cell.classList.add("flip");
          jobs.push({ cell, to, at: start + 260 + ri * 160 + ci * 22 + Math.random() * 180 });
        });
      });
      let lastSwap = 0;
      const tick = (now: number) => {
        const swap = now - lastSwap > 55;
        if (swap) lastSwap = now;
        for (let i = jobs.length - 1; i >= 0; i--) {
          const j = jobs[i];
          if (now >= j.at) {
            j.cell.textContent = j.to;
            j.cell.classList.remove("flip");
            jobs.splice(i, 1);
          } else if (swap) {
            j.cell.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        if (jobs.length) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.35 });
    io.observe(el);
    timer = window.setInterval(() => {
      if (!visible || document.hidden) return;
      page = (page + 1) % PAGES.length;
      flipTo(PAGES[page]);
    }, 5200);
    return () => { clearInterval(timer); cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <div className="[container-type:inline-size]">
      <div
        ref={root}
        role="img"
        aria-label="Example board of pull requests with their score and signal: held, clear or caution."
        className="rounded-lg bg-coal p-[2.2cqw] [--fw:calc((100cqw-4.4cqw-60px)/21)] md:[--fw:calc((100cqw-4.4cqw-150px)/36.5)]"
      >
        {PAGES[0].map((row, ri) => {
          const cells = cellsOf(row);
          return (
            <div key={ri} data-row={ri} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-white/15 py-3 last:border-0 md:flex-nowrap md:gap-x-[2.4cqw] md:py-[.7cqw]">
              {COLS.map((c, i) => (
                <span key={c.key} className={`code flex gap-[2px] ${c.key === "change" ? "order-first w-full md:order-none md:w-auto" : ""}`}>
                  {[...cells[i]].map((ch, k) => <span key={k} className="flap">{ch}</span>)}
                </span>
              ))}
              <span className="lamp ml-auto !h-[18px] !w-[18px] md:!h-[2cqw] md:!w-[2cqw]" data-s={row.signal} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
