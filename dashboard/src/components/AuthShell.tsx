import Link from "next/link";
import { Wordmark } from "@/components/Mark";

/** Clerk theming shared by sign-in and sign-up. */
export const clerkAppearance = {
  elements: {
    rootBox: "!w-full",
    cardBox: "!w-full !shadow-none !border-2 !border-rule",
    card: "!w-full !shadow-none",
    header: "!hidden",
    formButtonPrimary: "font-bold shadow-none",
  },
};

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="on-livery relative flex flex-col justify-between gap-10 overflow-hidden bg-livery p-[max(5vw,16px)] text-coal lg:p-12">
        <Link href="/" className="w-fit" aria-label="Verto home"><Wordmark /></Link>
        <p className="display relative z-10 hidden max-w-[11ch] text-[clamp(44px,5.6vw,88px)] lg:block">No red signals reach production.</p>

        <svg viewBox="0 0 720 220" className="-mx-12 -mb-4 hidden w-[calc(100%+6rem)] max-w-none lg:block" aria-hidden="true">
          <path d="M-20 40H190L290 140" fill="none" stroke="#0b3df5" strokeWidth="14" strokeLinejoin="round" />
          <path d="M-20 190H240L290 140" fill="none" stroke="#fff" strokeWidth="14" strokeLinejoin="round" />
          <path d="M-20 140H760" stroke="#131311" strokeWidth="14" />
          <g className="auth-train">
            {[0, -66, -132].map((x, i) => (
              <g key={x} transform={`translate(${x} 140)`}>
                <rect x="-30" y="-15" width="60" height="30" rx={i ? 5 : 13} fill="#fff" stroke="#131311" strokeWidth="4" />
                <rect x="-21" y="-7" width={i ? 42 : 32} height="14" rx="3" fill="#131311" />
              </g>
            ))}
          </g>
          <g transform="translate(470 122)">
            <path d="M0 0V-26" stroke="#131311" strokeWidth="8" />
            <rect x="-19" y="-116" width="38" height="96" rx="19" fill="#131311" />
            <circle cy="-97" r="11" fill="#3a3935" /><circle cy="-68" r="11" fill="#3a3935" />
            <circle cy="-39" r="11" fill="#1fe08a" />
          </g>
        </svg>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-[420px]">
          <h1 className="display text-[38px]">{title}</h1>
          <p className="mb-7 mt-2 text-[17px] text-muted">{subtitle}</p>
          <div className="clerk-light">{children}</div>
        </div>
      </main>
    </div>
  );
}
