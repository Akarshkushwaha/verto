"use client";

import { useEffect, useRef, useState } from "react";
import type { Signal } from "@/lib/checks";

type Stop = { name: string; body: string; file: string; diff: [string, string][]; signal: Signal; says: string };

const STOPS: Stop[] = [
  {
    name: "Missing environment variables",
    body: "Every new variable your code reads has to exist in Vercel production or in .env.example.",
    file: "lib/payments.ts",
    diff: [["+", "const key = process.env.STRIPE_KEY"]],
    signal: "danger", says: "STRIPE_KEY is missing from .env.example",
  },
  {
    name: "Destructive migrations",
    body: "Dropped tables and columns, NOT NULL without a default, and index builds that lock the table.",
    file: "migrations/0042_users.sql",
    diff: [["+", "ALTER TABLE users"], ["+", "  DROP COLUMN email;"]],
    signal: "danger", says: "Destructive migration",
  },
  {
    name: "No way back",
    body: "A new migration should ship with a working downgrade, so a release can be undone without hand-written SQL.",
    file: "versions/9f1c_add_plan.py",
    diff: [["+", "def downgrade():"], ["+", "    pass"]],
    signal: "caution", says: "1 migration has no working rollback",
  },
  {
    name: "Queries inside loops",
    body: "One query per row is fine with ten rows and an outage with ten thousand. Verto finds the loop and suggests the rewrite.",
    file: "api/orders.py",
    diff: [["+", "for o in orders:"], ["+", "    o.user = db.query(User).get(o.user_id)"]],
    signal: "danger", says: "Possible N+1 query at api/orders.py:2",
  },
  {
    name: "Config with a history",
    body: "Config Archaeology reads git history and the incidents your team recorded, then scores the change from 0 to 100.",
    file: "config/production.env",
    diff: [["-", "DB_POOL_SIZE=10"], ["+", "DB_POOL_SIZE=50"]],
    signal: "danger", says: "Outside the safe range recorded after an incident",
  },
  {
    name: "Infrastructure changes",
    body: "Terraform, Docker, CI and deploy files change how everything runs, so they always get pointed out.",
    file: "infra/main.tf",
    diff: [["-", 'instance_type = "t3.small"'], ["+", 'instance_type = "t3.micro"']],
    signal: "caution", says: "Infrastructure changes in 1 file",
  },
  {
    name: "Friday at six",
    body: "Merging late on a Friday or over the weekend gets a warning, because fewer people are around to help.",
    file: "Friday 18:04",
    diff: [["", "Merge pull request #218"]],
    signal: "caution", says: "Risky deploy window",
  },
  {
    name: "Your own rules",
    body: "Write a regex, choose whether it blocks or warns, and it runs on every added line from then on.",
    file: "checkout.js",
    diff: [["+", "debugger;"]],
    signal: "danger", says: "Custom rule: No Debugger Statements",
  },
];

/** Eight stops on one line. The train rides the track as the page scrolls. */
export function CheckLine() {
  const wrap = useRef<HTMLOListElement>(null);
  const track = useRef<SVGPathElement>(null);
  const ridden = useRef<SVGPathElement>(null);
  const train = useRef<SVGGElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const [line, setLine] = useState({ d: "", w: 0, h: 0 });

  // Measure the stops and run a track through them, with 45-degree bends.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const o = el.getBoundingClientRect();
      const pts = dots.current.filter(Boolean).map((n) => {
        const r = n!.getBoundingClientRect();
        return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2] as const;
      });
      let d = `M${pts[0][0]} 0`;
      pts.forEach(([x, y], i) => {
        d += `V${y}`;
        const next = pts[i + 1];
        if (next && next[0] !== x) {
          const run = Math.abs(next[0] - x), mid = (y + next[1]) / 2;
          d += `V${mid - run / 2}L${next[0]} ${mid + run / 2}`;
        }
      });
      d += `V${o.height}`;
      setLine({ d, w: o.width, h: o.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = wrap.current, path = track.current;
    if (!el || !path || !line.d) return;
    const total = path.getTotalLength();
    let raf = 0;
    const draw = () => {
      raf = 0;
      const top = el.getBoundingClientRect().top;
      const y = Math.min(line.h, Math.max(0, innerHeight * 0.55 - top));
      // Find the point on the track at this height.
      let lo = 0, hi = total;
      for (let i = 0; i < 16; i++) {
        const m = (lo + hi) / 2;
        if (path.getPointAtLength(m).y < y) lo = m; else hi = m;
      }
      const a = path.getPointAtLength(Math.max(0, lo - 12)), b = path.getPointAtLength(Math.min(total, lo + 12));
      const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      train.current?.setAttribute("transform", `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${deg})`);
      if (ridden.current) {
        ridden.current.style.strokeDasharray = `${total}`;
        ridden.current.style.strokeDashoffset = `${total - lo}`;
      }
      const o = el.getBoundingClientRect().top;
      dots.current.forEach((n) => {
        if (n) n.dataset.on = String(n.getBoundingClientRect().top - o <= y);
      });
    };
    const onScroll = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [line]);

  return (
    <ol ref={wrap} className="relative mt-14 pb-10">
      <svg className="pointer-events-none absolute inset-0 overflow-visible" width={line.w} height={line.h} aria-hidden="true">
        <path ref={track} d={line.d} fill="none" stroke="var(--rule)" strokeWidth="12" strokeLinejoin="round" />
        <path ref={ridden} d={line.d} fill="none" stroke="#0b3df5" strokeWidth="12" strokeLinejoin="round" className="dark:[stroke:#5a7dff]" />
        <g ref={train}>
          <rect x="-34" y="-14" width="62" height="28" rx="11" fill="#ffcb05" stroke="#131311" strokeWidth="4" />
          <rect x="-25" y="-6" width="34" height="12" rx="3" fill="#131311" />
        </g>
      </svg>

      {STOPS.map((s, i) => (
        <li key={s.name} className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-5 py-9 sm:grid-cols-[110px_minmax(0,1fr)] sm:gap-x-10 lg:py-11">
          <div className={`relative ${i % 2 ? "sm:pl-[62px]" : ""}`}>
            <span
              ref={(el) => { dots.current[i] = el; }}
              data-sig={s.signal}
              className="group relative mt-0.5 ml-1.5 block h-8 w-8 rounded-full border-[7px] border-ink bg-paper sm:ml-0"
            >
              <span
                className="absolute inset-[2px] scale-0 rounded-full transition-transform duration-300 group-data-[on=true]:scale-100"
                style={{ background: s.signal === "danger" ? "#ec2a1e" : "#ffa50a" }}
              />
            </span>
          </div>
          <div className="grid gap-x-12 gap-y-5 lg:grid-cols-2 lg:items-start">
            <div>
              <h3 className="display text-[26px] !leading-[1.08] sm:text-[34px]">{s.name}</h3>
              <p className="mt-3 max-w-[46ch] text-[17px] text-muted">{s.body}</p>
            </div>
            <div className="overflow-hidden rounded-md bg-panel">
              <p className="code px-4 pt-3 text-[13px] text-muted">{s.file}</p>
              <pre className="code overflow-x-auto px-4 pb-4 pt-2 text-[14px] leading-7">
                {s.diff.map(([mark, text]) => (
                  <span key={text} className={`block w-max min-w-full ${mark === "-" ? "text-muted line-through" : ""}`}>
                    <span className="inline-block w-5 select-none text-muted">{mark}</span>{text}
                  </span>
                ))}
              </pre>
              <p className="flex items-center gap-3 border-t-2 border-paper px-4 py-3 text-[15px] font-semibold leading-snug">
                <span className="lamp" data-s={s.signal} />{s.says}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
