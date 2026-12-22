import Link from "next/link";
import { Check } from "lucide-react";
import { NavbarActions } from "@/components/NavbarActions";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Mark, Wordmark } from "@/components/Mark";
import { SignalHero } from "@/components/SignalHero";
import { CheckLine } from "@/components/CheckLine";
import { DepartureBoard } from "@/components/DepartureBoard";

const GUTTER = "px-[max(5vw,16px)]";
const INNER = "mx-auto max-w-[1280px]";
const INSTALL_URL = "https://github.com/apps/verto-deploy-checker/installations/new";

const COMMENT_ROWS = [
  ["danger", "Performance & N+1 Queries", "Possible N+1 query: database call inside a loop at api/orders.py:2."],
  ["safe", "Env Var Validator", "No new environment variable references."],
  ["safe", "Database Migration Classifier", "No database migrations in this PR."],
  ["safe", "Config Archaeology", "No configuration values changed."],
] as const;

export default function LandingPage() {
  return (
    <>
      <div className="on-livery bg-livery text-coal">
        <header className={`${GUTTER} relative z-10`}>
          <nav className={`${INNER} flex min-h-[76px] items-center justify-between gap-4`} aria-label="Main">
            <Link href="/" aria-label="Verto home"><Wordmark /></Link>
            <div className="hidden items-center gap-8 font-semibold lg:flex">
              <a href="#checks" className="hover:underline">The eight checks</a>
              <a href="#pull-request" className="hover:underline">In your pull request</a>
              <a href="#start" className="hover:underline">Get started</a>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <ThemeToggle />
              <NavbarActions />
            </div>
          </nav>
        </header>

        <section className="overflow-hidden">
          <div className={GUTTER}>
            <div className={`${INNER} grid items-end gap-x-12 gap-y-6 pb-0 pt-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:pt-6`}>
              <h1 className="display text-[clamp(42px,6vw,88px)]">No red signals reach production.</h1>
              <div className="lg:pb-2">
                <p className="max-w-[44ch] text-[19px] font-medium leading-snug">
                  Verto checks every GitHub pull request for the changes that cause outages, and holds the risky ones before you merge.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/setup" className="btn btn-coal">Install on GitHub</Link>
                  <a href="#checks" className="btn btn-line">See what it checks</a>
                </div>
              </div>
            </div>
          </div>
          <SignalHero />
        </section>
      </div>

      <main>
        <section id="checks" className={`${GUTTER} pt-24 lg:pt-32`}>
          <div className={INNER}>
            <h2 className="display max-w-[16ch] text-[clamp(36px,5vw,68px)]">Eight stops before main</h2>
            <p className="mt-5 max-w-[58ch] text-[19px] text-muted">
              The checks run in parallel each time someone pushes. Each one looks only at what the pull request changes.
            </p>
            <CheckLine />
          </div>
        </section>

        <section className={`${GUTTER} mt-16 bg-express py-20 text-white lg:py-28`}>
          <div className={INNER}>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
              <h2 className="display max-w-[14ch] text-[clamp(36px,5vw,68px)]">Every pull request, on one board</h2>
              <p className="max-w-[42ch] text-[18px] leading-snug">
                The dashboard keeps the history for all your repositories: the score, the signal, and which check raised it.
              </p>
            </div>
            <DepartureBoard />
            <p className="mt-4 text-[15px] text-white/85">Sample pull requests</p>
          </div>
        </section>

        <section id="pull-request" className={`${GUTTER} py-24 lg:py-32`}>
          <div className={INNER}>
            <h2 className="display max-w-[17ch] text-[clamp(36px,5vw,68px)]">The verdict lands where you review</h2>
            <p className="mt-5 max-w-[58ch] text-[19px] text-muted">
              Verto posts one comment, updates it on every push, and sets a commit status. Make that status required and a red signal blocks the merge.
            </p>

            <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
              <article className="overflow-hidden rounded-lg border-2 border-ink">
                <header className="flex items-center gap-3 bg-ink px-5 py-3 text-paper">
                  <Mark className="h-6 w-6" />
                  <span className="font-bold">verto</span>
                  <span className="text-[15px] opacity-75">commented on #398</span>
                </header>
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="wide text-[24px]">Verto Deploy Check: DANGER</h3>
                    <p className="tnum text-[40px] font-extrabold leading-none tracking-tighter">40<span className="text-[20px] text-muted">/100</span></p>
                  </div>
                  <ul className="mt-5 border-t-2 border-ink">
                    {COMMENT_ROWS.map(([s, name, finding]) => (
                      <li key={name} className="grid grid-cols-[14px_minmax(0,1fr)] gap-x-4 border-b border-rule py-3.5 sm:grid-cols-[14px_190px_minmax(0,1fr)]">
                        <span className="lamp mt-1.5" data-s={s} />
                        <span className="font-semibold leading-snug">{name}</span>
                        <span className="col-start-2 text-[15px] leading-snug text-muted sm:col-start-3 sm:pt-0.5">{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              <article className="overflow-hidden rounded-lg border-2 border-ink">
                <header className="border-b-2 border-ink px-5 py-3 font-bold">Suggested fix, ready to commit</header>
                <pre className="code overflow-x-auto py-4 text-[13.5px] leading-7">
                  <span className="block w-max min-w-full bg-[#ec2a1e]/15 px-5">- for o in orders:</span>
                  <span className="block w-max min-w-full bg-[#ec2a1e]/15 px-5">-     o.user = db.query(User).get(o.user_id)</span>
                  <span className="block w-max min-w-full bg-[#00a457]/18 px-5">+ ids = [o.user_id for o in orders]</span>
                  <span className="block w-max min-w-full bg-[#00a457]/18 px-5">+ users = db.query(User).filter(User.id.in_(ids))</span>
                  <span className="block w-max min-w-full bg-[#00a457]/18 px-5">+ by_id = &#123;u.id: u for u in users&#125;</span>
                  <span className="block w-max min-w-full bg-[#00a457]/18 px-5">+ for o in orders:</span>
                  <span className="block w-max min-w-full bg-[#00a457]/18 px-5">+     o.user = by_id[o.user_id]</span>
                </pre>
                <p className="border-t border-rule px-5 py-4 text-[15px] text-muted">
                  For loops that query the database, AI rewrites the flagged lines as a GitHub suggestion. You read it and decide.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="start" className={`${GUTTER} on-livery bg-livery py-20 text-coal lg:py-28`}>
          <div className={`${INNER} grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center`}>
            <div>
              <h2 className="display text-[clamp(36px,5vw,68px)]">Get on board in three steps</h2>
              <ol className="mt-9">
                {[
                  ["Install the GitHub App", "Pick all your repositories or just a few. There is no code to add."],
                  ["Open a pull request", "Verto reads the diff and runs the eight checks."],
                  ["Read the signal", "Clear, caution or held, with a score and what to fix."],
                ].map(([title, body], i, all) => (
                  <li key={title} className="relative pb-8 pl-14 last:pb-0">
                    {i < all.length - 1 && <span className="absolute bottom-0 left-[13px] top-6 w-2.5 bg-coal" aria-hidden="true" />}
                    <span className="absolute left-0 top-0 h-9 w-9 rounded-full border-[8px] border-coal bg-white" aria-hidden="true" />
                    <h3 className="wide text-[22px]">{title}</h3>
                    <p className="mt-1 text-[17px]">{body}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* The ticket: notches are punched out with a mask, so the yellow shows through. */}
            <div className="group transition-transform duration-500 lg:rotate-2 lg:hover:rotate-0">
              <div
                className="grid bg-white sm:grid-cols-[minmax(0,1fr)_210px]"
                style={{ borderRadius: 10 }}
              >
                <div className="p-7 sm:p-9">
                  <div className="flex items-center justify-between gap-4">
                    <Mark className="h-9 w-9" />
                    <span className="font-semibold">Optional</span>
                  </div>
                  <h3 className="display mt-7 text-[clamp(44px,5.4vw,72px)] !leading-[.9]">Bring your own AI key</h3>
                  <p className="mt-4 text-[18px] font-semibold">Pick the model that writes your summaries and fixes</p>
                  <ul className="mt-6 grid gap-2.5">
                    {["Groq, Gemini, OpenAI, Grok or OpenRouter", "Works without one, on Verto's shared key", "Encrypted, and never shown again", "The verdict never depends on AI"].map((f) => (
                      <li key={f} className="flex items-start gap-3"><Check className="mt-0.5 h-5 w-5 flex-none" strokeWidth={3} />{f}</li>
                    ))}
                  </ul>
                </div>
                <div className="relative flex flex-col justify-between gap-6 border-t-[3px] border-dashed border-coal/40 p-7 sm:border-l-[3px] sm:border-t-0">
                  <span className="absolute -top-[17px] -left-4 h-8 w-8 rounded-full bg-livery sm:-left-[17px] sm:-top-4" aria-hidden="true" />
                  <span className="absolute -right-4 -top-[17px] h-8 w-8 rounded-full bg-livery sm:-bottom-4 sm:-left-[17px] sm:right-auto sm:top-auto" aria-hidden="true" />
                  <div>
                    <p className="text-[15px]">From</p>
                    <p className="wide text-[20px]">Your branch</p>
                    <p className="mt-4 text-[15px]">To</p>
                    <p className="wide text-[20px]">Production</p>
                  </div>
                  <a href={INSTALL_URL} target="_blank" rel="noreferrer" aria-label="Install Verto on GitHub" className="btn btn-coal w-full">Install</a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={`${GUTTER} overflow-hidden bg-coal pt-14 text-white`}>
        <div className={`${INNER} flex flex-wrap items-start justify-between gap-x-12 gap-y-6`}>
          <p className="max-w-[34ch] text-[17px] text-white/80">The signal between your pull request and production.</p>
          <nav className="flex flex-wrap gap-x-8 gap-y-3 font-semibold" aria-label="Footer">
            <a href="#checks" className="hover:underline">The eight checks</a>
            <a href="#start" className="hover:underline">Get started</a>
            <Link href="/dashboard" className="hover:underline">Dashboard</Link>
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
          </nav>
        </div>
        <p className={`${INNER} mt-8 text-[15px] text-white/60`}>© 2026 Verto</p>
        <div className={`${INNER} -mb-[.13em] mt-6 text-[clamp(96px,25vw,380px)] font-extrabold leading-[.8] tracking-[-.06em] text-livery [font-stretch:125%]`} aria-hidden="true">
          Verto
        </div>
      </footer>
    </>
  );
}
