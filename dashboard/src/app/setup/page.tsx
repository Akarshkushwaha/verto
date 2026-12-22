"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useApi } from "@/lib/useApi";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Wordmark } from "@/components/Mark";

const GITHUB_APP_INSTALL_URL = "https://github.com/apps/verto-deploy-checker/installations/new";
const STATE_KEY = "verto-install-state";

/** GitHub hands `state` back after the install, which proves the install was started in this browser. */
function withState(e: React.MouseEvent<HTMLAnchorElement>) {
  try {
    const state = localStorage.getItem(STATE_KEY) ?? crypto.randomUUID();
    localStorage.setItem(STATE_KEY, state);
    e.currentTarget.href = `${GITHUB_APP_INSTALL_URL}?state=${state}`;
  } catch {
    /* storage blocked: they get asked to confirm the link instead */
  }
}

const STEPS = ["Create your account", "Install the GitHub App", "Open a pull request"];

function SetupContent() {
  const api = useApi();
  const params = useSearchParams();
  const installationId = params.get("installation_id");
  const oauthCode = params.get("code");
  const state = params.get("state");
  const { isLoaded, isSignedIn } = useAuth();
  // GitHub sends people back here with an installation_id. Step 2 is done once it's linked to their account.
  const [active, setActive] = useState(installationId ? 2 : 1);
  const [done, setDone] = useState<number[]>([]);
  const [linking, setLinking] = useState(Boolean(installationId));
  const [mustConfirm, setMustConfirm] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const link = useCallback(async () => {
    setMustConfirm(false);
    setLinking(true);
    setError("");
    try {
      const res = await api("/api/link-installation", { method: "POST", body: { installation_id: installationId, code: oauthCode } });
      if (res.status === 403) {
        return setError("GitHub didn't confirm that you manage this installation. Only the account owner, or an admin of every repository in it, can link it.");
      }
      if (!res.ok) throw new Error();
      setDone([1, 2]);
      setActive(3);
    } catch {
      setError("GitHub installed the app, but we couldn't link it to your account. On GitHub, open the app's settings and save again to retry.");
    } finally {
      setLinking(false);
    }
  }, [api, installationId, oauthCode]);

  useEffect(() => {
    if (!installationId || !isLoaded) return;
    (async () => {
      if (!isSignedIn) return setLinking(false);
      let expected: string | null = null;
      try {
        expected = localStorage.getItem(STATE_KEY);
      } catch {
        /* storage blocked: ask below */
      }
      // Without our own state, someone else may have sent this link to connect their installation to this account.
      if (!state || state !== expected) {
        setMustConfirm(true);
        return setLinking(false);
      }
      await link();
    })();
  }, [installationId, state, link, isLoaded, isSignedIn]);

  const finish = (step: number) => {
    setDone((prev) => (prev.includes(step) ? prev : [...prev, step]));
    setError("");
    if (step < STEPS.length) setActive(step + 1);
  };

  const verify = async () => {
    setVerifying(true);
    setError("");
    try {
      const res = await api("/api/integrations");
      if (!res.ok) setError("We couldn't check your installation. Make sure you're signed in, then try again.");
      else if ((await res.json()).has_installation) finish(2);
      else setError("No linked installation yet. Install the app first, then try again.");
    } catch {
      setError("The Verto API didn't answer. Try again.");
    } finally {
      setVerifying(false);
    }
  };

  const bodies = [
    <>
      <p>Your account holds your check history and settings. Already signed in? Carry on.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={() => finish(1)} className="btn">I have an account</button>
        <Link href="/sign-up" className="btn btn-line">Sign up</Link>
      </div>
    </>,
    installationId && linking ? <p role="status">Linking the installation to your account.</p>
    : installationId && isLoaded && !isSignedIn ? <>
      <p>GitHub installed the app. Sign in to link it to your account.</p>
      <div className="mt-5"><Link href={`/sign-in?redirect_url=${encodeURIComponent(`/setup?${params}`)}`} className="btn">Sign in to finish</Link></div>
    </> : mustConfirm ? <>
      <p>Did you just install Verto on GitHub yourself? Link it only if you did. If someone sent you this page, close it: linking would let their pull requests use your settings and AI key.</p>
      <div className="mt-5"><button type="button" onClick={link} className="btn">Yes, link it to my account</button></div>
    </> : <>
      <p>Choose all your repositories or only the ones you want checked. GitHub opens in a new tab; come back here when you&apos;re finished.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={GITHUB_APP_INSTALL_URL} onClick={withState} target="_blank" rel="noreferrer" className="btn">Install on GitHub</a>
        <button type="button" onClick={verify} disabled={verifying} className="btn btn-line">{verifying ? "Checking" : "I've installed it"}</button>
      </div>
    </>,
    <>
      <p>Verto is listening. Open a pull request, or push to one that&apos;s already open, and the verdict appears as a comment with a commit status.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/dashboard" className="btn" onClick={() => finish(3)}>Go to your dashboard</Link>
      </div>
    </>,
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="on-livery bg-livery px-[max(5vw,16px)] pb-12 pt-4 text-coal">
        <div className="mx-auto max-w-[1080px]">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" aria-label="Verto home"><Wordmark /></Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/dashboard" className="btn btn-coal">Dashboard</Link>
            </div>
          </div>
          <h1 className="display mt-14 max-w-[13ch] text-[clamp(40px,7vw,84px)]">Connect your repository</h1>
        </div>
      </header>

      <main className="flex-1 px-[max(5vw,16px)] py-14">
        <ol className="mx-auto max-w-[1080px]">
          {STEPS.map((title, i) => {
            const step = i + 1, isDone = done.includes(step), isActive = active === step;
            return (
              <li key={title} className="relative grid grid-cols-[52px_minmax(0,1fr)] gap-x-5 pb-10 last:pb-0 sm:gap-x-8">
                {step < STEPS.length && (
                  <span className="absolute bottom-0 left-5 top-6 w-3 bg-rule" aria-hidden="true">
                    <span className="block h-full w-full origin-top bg-ink transition-transform duration-700" style={{ transform: `scaleY(${isDone ? 1 : 0})` }} />
                  </span>
                )}
                <span className={`relative grid h-[52px] w-[52px] place-items-center rounded-full border-[9px] bg-paper transition-colors ${isDone || isActive ? "border-ink" : "border-rule"}`} aria-hidden="true">
                  <span className="lamp !h-5 !w-5 transition-transform duration-300" data-s={isDone ? "safe" : "caution"} style={{ transform: `scale(${isDone || isActive ? 1 : 0})` }} />
                </span>
                <div className="pt-1.5">
                  <h2>
                    <button type="button" onClick={() => setActive(step)} aria-expanded={isActive} className="display text-left text-[clamp(24px,3.4vw,38px)] hover:underline">{title}</button>
                  </h2>
                  {isActive && (
                    <div className="drop-in mt-4 max-w-[60ch] text-[18px]">
                      {bodies[i]}
                      {error && <p role="alert" className="mt-4 font-semibold text-stop">{error}</p>}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}

export default function SetupPage() {
  return <Suspense><SetupContent /></Suspense>;
}
