"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Signal } from "@/lib/checks";

/* The hero is a working model of Verto: a pull request rolls in on its branch,
   stops while eight checks run, then either carries on to production or is
   switched into the siding. Scores follow backend/scoring.py. */

type Run = { title: string; signal: Signal; score: number; flagged: number[]; verdict: string; finding: string };

const RUNS: Run[] = [
  {
    title: "Drop users.email",
    signal: "danger", score: 40, flagged: [1, 2],
    verdict: "Held at the signal",
    finding: "The migration deletes a column and has no working rollback.",
  },
  {
    title: "Fix button label",
    signal: "safe", score: 100, flagged: [],
    verdict: "Clear to production",
    finding: "All checks passed. No deployment risks detected.",
  },
  {
    title: "Load orders in a loop",
    signal: "danger", score: 40, flagged: [3],
    verdict: "Held at the signal",
    finding: "Database call inside a loop. A suggested fix is posted on the pull request.",
  },
  {
    title: "Bump Terraform config",
    signal: "caution", score: 75, flagged: [5],
    verdict: "Proceed with caution",
    finding: "Infrastructure changes in 1 file. Worth a second look before you merge.",
  },
];

type Pt = [number, number];
type Geometry = {
  w: number; h: number; main: number; lineW: number;
  branches: Pt[][]; stop: number; split: number;
  pass: Pt[]; siding: Pt[]; car: number; carH: number;
  signal: Pt; scale: number;
};

const WIDE: Geometry = {
  w: 1440, h: 384, main: 236, lineW: 16,
  branches: [
    [[-260, 76], [350, 76], [510, 236]],
    [[-260, 156], [350, 156], [430, 236]],
    [[-260, 236], [430, 236]],
    [[-260, 316], [350, 316], [430, 236]],
  ],
  stop: 716, split: 850,
  pass: [[1760, 236]],
  siding: [[960, 346], [1262, 346]],
  car: 70, carH: 34, signal: [752, 216], scale: 1,
};

const NARROW: Geometry = {
  w: 440, h: 400, main: 200, lineW: 12,
  branches: [
    [[-160, 80], [30, 80], [150, 200]],
    [[-160, 140], [40, 140], [100, 200]],
    [[-160, 200], [100, 200]],
    [[-160, 260], [40, 260], [100, 200]],
  ],
  stop: 216, split: 268,
  pass: [[620, 200]],
  siding: [[338, 270], [338, 372]],
  car: 42, carH: 22, signal: [240, 186], scale: 0.8,
};

const LINE_COLOURS = ["var(--track-blue)", "#ffffff", "var(--track)", "#f2559d"];

/** Polyline with rounded corners. */
function route(points: Pt[], r = 26): string {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const next = points[i + 1];
    if (!next) { d += `L${x} ${y}`; break; }
    const [px, py] = points[i - 1];
    const a = Math.hypot(x - px, y - py), b = Math.hypot(next[0] - x, next[1] - y);
    const ra = Math.min(r, a / 2), rb = Math.min(r, b / 2);
    d += `L${x - ((x - px) / a) * ra} ${y - ((y - py) / a) * ra}Q${x} ${y} ${x + ((next[0] - x) / b) * rb} ${y + ((next[1] - y) / b) * rb}`;
  }
  return d;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const ARRIVE = 2100, CHECK = 230, DEPART = 2300, REST = 2600;

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

export function SignalHero() {
  const narrow = useMedia("(max-width: 760px)");
  const still = useMedia("(prefers-reduced-motion: reduce)");
  const g = narrow ? NARROW : WIDE;

  const [run, setRun] = useState(0);
  const [lit, setLit] = useState(0); // how many of the eight checks have finished
  const [round, setRound] = useState(0);
  const cars = useRef<(SVGGElement | null)[]>([]);
  const rail = useRef<SVGPathElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const active = RUNS[run];
  const held = active.signal === "danger";
  const shown = still ? 8 : lit;
  const done = shown >= 8;

  const branch = g.branches[run];
  const trainRoute = route([...branch, [g.split, g.main], ...(held ? g.siding : g.pass)]);

  const send = useCallback((i: number) => {
    setLit(0);
    setRun(i);
    setRound((n) => n + 1);
  }, []);

  useEffect(() => {
    const path = rail.current;
    if (!path) return;
    const total = path.getTotalLength();
    const step = g.car + 6;

    // Distance along the route at which the nose reaches the signal.
    let stopAt = 0;
    for (let s = 0; s < total; s += 4) {
      const p = path.getPointAtLength(s);
      if (p.x >= g.stop && Math.abs(p.y - g.main) < 1) { stopAt = s; break; }
    }
    const endAt = held ? total - 14 : total;

    const place = (nose: number) => {
      cars.current.forEach((el, i) => {
        if (!el) return;
        const mid = nose - g.car / 2 - i * step;
        const a = path.getPointAtLength(Math.max(0, mid - g.car * 0.32));
        const b = path.getPointAtLength(Math.max(0.1, mid + g.car * 0.32));
        const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        el.setAttribute("transform", `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${deg})`);
      });
    };

    if (still) { place(held ? endAt : stopAt + 300 * g.scale); return; }

    let raf = 0, clock = 0, last = 0, lamps = -1, visible = true;
    const checksEnd = ARRIVE + CHECK * 8 + 250;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      // Clamp the step so a background tab resumes instead of jumping ahead.
      const dt = Math.min(now - (last || now), 50);
      last = now;
      if (!visible) return;
      clock += dt;
      if (clock < ARRIVE) {
        place(stopAt * easeOut(clock / ARRIVE));
      } else if (clock < checksEnd) {
        place(stopAt);
        const n = Math.min(8, Math.floor((clock - ARRIVE) / CHECK));
        if (n !== lamps) { lamps = n; setLit(n); }
      } else {
        if (lamps !== 8) { lamps = 8; setLit(8); }
        const t = Math.min(1, (clock - checksEnd) / DEPART);
        place(stopAt + (endAt - stopAt) * (held ? easeInOut(t) : easeIn(t)));
        if (clock > checksEnd + DEPART + REST) { cancelAnimationFrame(raf); send((run + 1) % RUNS.length); }
      }
    };
    place(0);
    raf = requestAnimationFrame(tick);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (box.current) seen.observe(box.current);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); };
  }, [run, round, g, held, still, send]);

  const [sx, sy] = g.signal;
  const lampOn = (s: Signal) => done && active.signal === s;

  return (
    <div ref={box}>
      <svg
        viewBox={`0 0 ${g.w} ${g.h}`}
        className="block w-full"
        role="img"
        aria-label={`Track diagram. The pull request "${active.title}" reaches the Verto signal. ${active.verdict}.`}
      >
        {/* branches, drawn far to near */}
        {g.branches.map((b, i) => (
          <path key={i} d={route(b)} fill="none" stroke={LINE_COLOURS[i]} strokeWidth={g.lineW} strokeLinecap="round" />
        ))}
        <path d={route([[g.split, g.main], ...g.siding])} fill="none" stroke="var(--track)" strokeWidth={g.lineW} />
        <path d={`M-20 ${g.main}H${g.w + 20}`} stroke="var(--track)" strokeWidth={g.lineW} />

        {/* buffer stop */}
        {narrow
          ? <path d="M318 380H358" stroke="#d11a10" strokeWidth="14" />
          : <path d="M1270 322V370" stroke="#d11a10" strokeWidth="16" />}

        {/* production station */}
        <circle cx={narrow ? 392 : 1262} cy={g.main} r={narrow ? 13 : 19} fill="#fff" stroke="var(--track)" strokeWidth={narrow ? 6 : 8} />
        <g fill="currentColor" fontWeight="800" style={{ fontStretch: "112%" }}>
          <text x={narrow ? 432 : 1262} y={narrow ? 172 : 194} textAnchor={narrow ? "end" : "middle"} fontSize={narrow ? 20 : 27}>Production</text>
          <text x={narrow ? 306 : 1296} y={narrow ? 366 : 355} textAnchor={narrow ? "end" : "start"} fontSize={narrow ? 20 : 27}>Fix it</text>
        </g>

        {/* the points: a short blade that swings to the chosen route */}
        <g transform={`translate(${g.split} ${g.main})`}>
          <circle r={g.lineW * 0.95} fill="var(--track)" />
          <rect
            x="0" y="-3" width={g.lineW * 2.4} height="6" rx="3" fill="var(--field)"
            style={{ transform: `rotate(${done && held ? 45 : 0}deg)`, transition: "transform .35s cubic-bezier(.3,1.7,.5,1)" }}
          />
        </g>

        <path ref={rail} d={trainRoute} fill="none" />
        {[2, 1, 0].map((i) => (
          <g key={i} ref={(el) => { cars.current[i] = el; }} transform="translate(-400 0)">
            <rect x={-g.car / 2} y={-g.carH / 2} width={g.car} height={g.carH} rx={i === 0 ? g.carH * 0.42 : 6} fill="#fff" stroke="#131311" strokeWidth={narrow ? 3 : 4} />
            <rect x={-g.car / 2 + 9} y={-g.carH / 2 + 7} width={g.car - (i === 0 ? 30 : 18)} height={g.carH - 14} rx="3" fill="#131311" />
            {i === 0 && <circle cx={g.car / 2 - 11} r={narrow ? 2.6 : 4.4} fill="#ffa50a" />}
          </g>
        ))}

        {/* the Verto signal */}
        <g transform={`translate(${sx} ${sy}) scale(${g.scale})`}>
          <path d="M0 0V-40" stroke="var(--post)" strokeWidth="9" />
          <rect x="-29" y="-186" width="58" height="152" rx="29" fill="var(--post)" />
          {(["danger", "caution", "safe"] as const).map((s, i) => (
            <circle
              key={s} cy={-156 + i * 46} r="17"
              fill={lampOn(s) ? { danger: "#ff3b2e", caution: "#ffa50a", safe: "#1fe08a" }[s] : "var(--lens)"}
              style={{ transition: "fill .15s" }}
            />
          ))}
          {/* eight check lamps */}
          <g transform="translate(48 -170)">
            {Array.from({ length: 8 }, (_, i) => (
              <circle
                key={i} cx={(i % 4) * 22 + 6} cy={Math.floor(i / 4) * 22 + 6} r="7.5"
                fill={i >= shown ? "transparent" : active.flagged.includes(i) ? (active.signal === "danger" && i !== 2 ? "#ec2a1e" : "#ff9100") : "currentColor"}
                stroke="currentColor" strokeWidth="3"
              />
            ))}
            <text y="62" x="-1" fontSize="17" fontWeight="700" fill="currentColor" className="tnum">{shown} of 8 checks</text>
          </g>
        </g>
      </svg>

      <div className="bg-coal dark:bg-panel px-[max(5vw,16px)] text-white">
        <div className="mx-auto grid max-w-[1280px] gap-x-12 gap-y-6 py-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <p className="mb-3 text-[15px] text-white/70">Send a pull request down the line</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {RUNS.map((r, i) => (
                <button
                  key={r.title}
                  type="button"
                  onClick={() => send(i)}
                  aria-pressed={i === run}
                  className={`min-h-[60px] rounded-md px-3 py-2 text-left text-[15px] font-semibold leading-snug transition-colors ${
                    i === run ? "bg-livery text-coal" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  {r.title}
                </button>
              ))}
            </div>
          </div>
          <div className="flex min-h-[92px] items-center gap-5">
            <div className="tnum w-[104px] flex-none text-right text-[56px] font-extrabold leading-none tracking-tighter">
              {done ? active.score : <span className="text-white/45">{shown}<span className="text-[30px]">/8</span></span>}
            </div>
            <div className="border-l border-white/25 pl-5">
              <p className="flex items-center gap-2.5 text-[19px] font-bold">
                <span className="lamp" data-s={done ? active.signal : undefined} />
                {done ? active.verdict : "Checking the diff"}
              </p>
              <p className="mt-1 text-[15px] leading-snug text-white/75">
                {done ? active.finding : "Eight checks run on every push to the pull request."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
