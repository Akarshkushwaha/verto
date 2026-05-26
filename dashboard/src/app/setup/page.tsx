"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Copy, Check, ChevronRight, ExternalLink, GitBranch, Link2, Settings, Zap, ArrowRight } from "lucide-react";

const WEBHOOK_URL = "https://verto-backend.onrender.com/webhooks/github";
const DASHBOARD_URL = "https://verto-phi.vercel.app/dashboard";

function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="mt-3 rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      {label && <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</div>}
      <div className="relative bg-gray-900 p-4">
        <pre className="text-sm text-emerald-400 font-mono overflow-x-auto whitespace-pre-wrap break-all">{code}</pre>
        <button
          onClick={copy}
          className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md text-xs transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}

const steps = [
  { id: 1, title: "Create your Verto account", icon: Zap },
  { id: 2, title: "Create a GitHub App", icon: GitBranch },
  { id: 3, title: "Configure the webhook", icon: Link2 },
  { id: 4, title: "Add secrets to Verto backend", icon: Settings },
  { id: 5, title: "Install the App on your repo", icon: CheckCircle2 },
];

export default function SetupPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const markDone = (step: number) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps((prev) => [...prev, step]);
    }
    if (step < steps.length) setActiveStep(step + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-900">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
              <line x1="12" y1="22" x2="12" y2="15.5"></line>
              <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
              <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
              <line x1="12" y1="2" x2="12" y2="8.5"></line>
            </svg>
            <span className="text-lg font-bold tracking-tight text-gray-900">Verto</span>
          </Link>
          <Link href="/dashboard" className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
            Go to Dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Page title */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            Setup Guide
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
            Get Verto running in your repo
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl">
            Follow these steps to connect Verto to your GitHub repository. Once set up, every pull request will automatically be checked before merging.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar step tracker */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sticky top-24">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Progress</p>
              <div className="space-y-2">
                {steps.map((step) => {
                  const isDone = completedSteps.includes(step.id);
                  const isActive = activeStep === step.id;
                  return (
                    <button
                      key={step.id}
                      onClick={() => setActiveStep(step.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                        isActive ? "bg-blue-50 border border-blue-200" : "hover:bg-gray-50"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      ) : isActive ? (
                        <div className="w-5 h-5 rounded-full border-2 border-blue-500 flex items-center justify-center flex-shrink-0">
                          <div className="w-2 h-2 rounded-full bg-blue-500" />
                        </div>
                      ) : (
                        <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                      )}
                      <span className={`text-sm font-medium ${isActive ? "text-blue-700" : isDone ? "text-gray-500" : "text-gray-700"}`}>
                        {step.title}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                  <span>Completion</span>
                  <span>{completedSteps.length}/{steps.length}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${(completedSteps.length / steps.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Main content area */}
          <div className="lg:col-span-2 space-y-4">

            {/* ── Step 1 ── */}
            <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${activeStep === 1 ? "border-blue-200" : "border-gray-200"}`}>
              <button
                className="w-full flex items-center gap-4 p-6 text-left"
                onClick={() => setActiveStep(activeStep === 1 ? 0 : 1)}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                  completedSteps.includes(1) ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : activeStep === 1 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                }`}>{completedSteps.includes(1) ? "✓" : "1"}</div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Create your Verto account</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Sign up and access your dashboard</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 ml-auto transition-transform ${activeStep === 1 ? "rotate-90" : ""}`} />
              </button>
              {activeStep === 1 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-5">
                  <p className="text-sm text-gray-600 mb-4">
                    You're already here! Your Verto account is linked to your GitHub or email via Clerk. Your dashboard is ready to display check results as soon as your GitHub App is connected.
                  </p>
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-emerald-800">Account active</p>
                      <p className="text-xs text-emerald-600 mt-0.5">Your dashboard is live at <a href={DASHBOARD_URL} target="_blank" rel="noreferrer" className="underline">{DASHBOARD_URL}</a></p>
                    </div>
                  </div>
                  <button onClick={() => markDone(1)} className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors">
                    Continue <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* ── Step 2 ── */}
            <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${activeStep === 2 ? "border-blue-200" : "border-gray-200"}`}>
              <button
                className="w-full flex items-center gap-4 p-6 text-left"
                onClick={() => setActiveStep(activeStep === 2 ? 0 : 2)}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                  completedSteps.includes(2) ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : activeStep === 2 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                }`}>{completedSteps.includes(2) ? "✓" : "2"}</div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Create a GitHub App</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Register Verto as a GitHub App in your account</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 ml-auto transition-transform ${activeStep === 2 ? "rotate-90" : ""}`} />
              </button>
              {activeStep === 2 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-5 space-y-4">
                  <p className="text-sm text-gray-600">
                    Verto uses a GitHub App to listen for pull request events and post check results as PR comments. Follow these steps to create one.
                  </p>
                  <ol className="space-y-3 text-sm text-gray-700">
                    {[
                      <>Go to <a href="https://github.com/settings/apps/new" target="_blank" rel="noreferrer" className="text-blue-600 underline inline-flex items-center gap-1">GitHub → Settings → Developer settings → GitHub Apps → New GitHub App <ExternalLink className="w-3 h-3" /></a></>,
                      <>Set <strong>GitHub App name</strong> to anything, e.g. <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">My Verto</code></>,
                      <>Set <strong>Homepage URL</strong> to <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">{DASHBOARD_URL}</code></>,
                      <>Set <strong>Webhook URL</strong> to the Verto webhook (you'll configure this in Step 3)</>,
                      <><strong>Permissions required:</strong> Pull requests → Read &amp; Write, Contents → Read-only, Commit statuses → Read &amp; Write</>,
                      <>Under <strong>Subscribe to events</strong>, check: <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">Pull request</code></>,
                      <>Click <strong>Create GitHub App</strong></>,
                    ].map((item, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                    <strong>⚠️ Important:</strong> After creating the App, go to <strong>Generate a private key</strong> and download the <code className="bg-amber-100 px-1 rounded text-xs">.pem</code> file — you'll need it in Step 4.
                  </div>
                  <button onClick={() => markDone(2)} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors">
                    Done, continue <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* ── Step 3 ── */}
            <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${activeStep === 3 ? "border-blue-200" : "border-gray-200"}`}>
              <button
                className="w-full flex items-center gap-4 p-6 text-left"
                onClick={() => setActiveStep(activeStep === 3 ? 0 : 3)}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                  completedSteps.includes(3) ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : activeStep === 3 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                }`}>{completedSteps.includes(3) ? "✓" : "3"}</div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Configure the webhook</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Point GitHub events to the Verto backend</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 ml-auto transition-transform ${activeStep === 3 ? "rotate-90" : ""}`} />
              </button>
              {activeStep === 3 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-5 space-y-4">
                  <p className="text-sm text-gray-600">In your GitHub App settings, set the <strong>Webhook URL</strong> to the Verto backend endpoint:</p>
                  <CodeBlock code={WEBHOOK_URL} label="Webhook URL" />
                  <p className="text-sm text-gray-600 mt-4">
                    Also set a <strong>Webhook Secret</strong> — this is a random string you invent. Copy it, you'll add it to the backend in the next step.
                  </p>
                  <CodeBlock code="openssl rand -hex 32" label="Generate a random secret (run in terminal)" />
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800">
                    <strong>💡 Tip:</strong> Make sure your Verto backend on Render is deployed and running before saving the webhook — GitHub will ping it to verify.
                  </div>
                  <button onClick={() => markDone(3)} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors">
                    Done, continue <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* ── Step 4 ── */}
            <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${activeStep === 4 ? "border-blue-200" : "border-gray-200"}`}>
              <button
                className="w-full flex items-center gap-4 p-6 text-left"
                onClick={() => setActiveStep(activeStep === 4 ? 0 : 4)}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                  completedSteps.includes(4) ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : activeStep === 4 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                }`}>{completedSteps.includes(4) ? "✓" : "4"}</div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Add secrets to Verto backend</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Configure environment variables on Render</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 ml-auto transition-transform ${activeStep === 4 ? "rotate-90" : ""}`} />
              </button>
              {activeStep === 4 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-5 space-y-4">
                  <p className="text-sm text-gray-600">
                    Go to your Verto backend service on <a href="https://render.com" target="_blank" rel="noreferrer" className="text-blue-600 underline">Render</a> → <strong>Environment</strong> and add these variables:
                  </p>
                  <CodeBlock
                    label="Environment Variables (Render → Environment → Add variables)"
                    code={`GITHUB_APP_ID=<your_app_id>
GITHUB_APP_PRIVATE_KEY=<contents_of_.pem_file>
GITHUB_WEBHOOK_SECRET=<the_secret_you_generated>
GROQ_API_KEY=<your_groq_api_key>
DATABASE_URL=<your_postgres_url>
DASHBOARD_URL=https://verto-phi.vercel.app
SLACK_WEBHOOK_URL=<optional_slack_webhook>
DISCORD_WEBHOOK_URL=<optional_discord_webhook>`}
                  />
                  <div className="space-y-2 text-sm text-gray-600">
                    <p><strong>Where to find each value:</strong></p>
                    <ul className="space-y-1.5 ml-4 list-disc text-gray-500">
                      <li><code className="bg-gray-100 px-1 rounded text-xs">GITHUB_APP_ID</code> — shown on your GitHub App's settings page</li>
                      <li><code className="bg-gray-100 px-1 rounded text-xs">GITHUB_APP_PRIVATE_KEY</code> — the contents of the .pem file you downloaded</li>
                      <li><code className="bg-gray-100 px-1 rounded text-xs">GROQ_API_KEY</code> — from <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="text-blue-600 underline">console.groq.com</a> (free tier available)</li>
                      <li><code className="bg-gray-100 px-1 rounded text-xs">DATABASE_URL</code> — your Postgres connection string (Neon, Supabase, or Railway)</li>
                    </ul>
                  </div>
                  <button onClick={() => markDone(4)} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors">
                    Done, continue <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* ── Step 5 ── */}
            <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${activeStep === 5 ? "border-blue-200" : "border-gray-200"}`}>
              <button
                className="w-full flex items-center gap-4 p-6 text-left"
                onClick={() => setActiveStep(activeStep === 5 ? 0 : 5)}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                  completedSteps.includes(5) ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : activeStep === 5 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"
                }`}>{completedSteps.includes(5) ? "✓" : "5"}</div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Install the App on your repo</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Activate Verto checks on a repository</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 ml-auto transition-transform ${activeStep === 5 ? "rotate-90" : ""}`} />
              </button>
              {activeStep === 5 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-5 space-y-4">
                  <p className="text-sm text-gray-600">
                    Now install the GitHub App you created onto your target repository.
                  </p>
                  <ol className="space-y-3 text-sm text-gray-700">
                    {[
                      "Go to your GitHub App settings page",
                      'Click "Install App" in the left sidebar',
                      "Choose your account or organization",
                      'Select the repository you want to protect, then click "Install"',
                    ].map((item, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <h3 className="font-bold text-emerald-800 mb-2">🎉 You're all set!</h3>
                    <p className="text-sm text-emerald-700">
                      Open a pull request in that repository. Verto will automatically run checks and post a comment with the results within seconds. All check data will appear in your dashboard.
                    </p>
                  </div>

                  <button onClick={() => markDone(5)} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors">
                    <CheckCircle2 className="w-4 h-4" /> Mark complete
                  </button>
                </div>
              )}
            </div>

            {/* All done */}
            {completedSteps.length === steps.length && (
              <div className="bg-blue-600 rounded-2xl p-8 text-center shadow-xl shadow-blue-200">
                <div className="text-4xl mb-3">🚀</div>
                <h2 className="text-2xl font-extrabold text-white mb-2">Verto is live on your repo!</h2>
                <p className="text-blue-100 mb-6">Open a pull request to see your first Verto check in action.</p>
                <Link href="/dashboard" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-colors">
                  View Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
