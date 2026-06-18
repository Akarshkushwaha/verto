"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Check, ChevronRight, ExternalLink, GitBranch, Zap, ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

// Update this to your actual GitHub App slug if it's different
const GITHUB_APP_INSTALL_URL = "https://github.com/apps/verto-deploy-checker";
const DASHBOARD_URL = "https://verto-phi.vercel.app/dashboard";

const steps = [
  { id: 1, title: "Create your Verto account", icon: Zap },
  { id: 2, title: "Install the Verto GitHub App", icon: GitBranch },
  { id: 3, title: "Watch the magic happen", icon: CheckCircle2 },
];

function SetupContent() {
  const [activeStep, setActiveStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const searchParams = useSearchParams();
  const { getToken } = useAuth();
  const installationId = searchParams.get("installation_id");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");

  useEffect(() => {
    async function linkInstallation() {
      if (installationId) {
        // Automatically jump to step 3 if coming back from GitHub installation
        setActiveStep(3);
        setCompletedSteps([1, 2]);
        
        try {
          const token = await getToken();
          const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
          await fetch(`${API_URL}/api/link-installation`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify({ installation_id: installationId })
          });
        } catch (error) {
          console.error("Failed to link installation:", error);
        }
      }
    }
    linkInstallation();
  }, [installationId, getToken]);

  const markDone = (step: number) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps((prev) => [...prev, step]);
    }
    if (step < steps.length) setActiveStep(step + 1);
  };

  const handleVerifyInstallation = async () => {
    setIsVerifying(true);
    setVerifyError("");
    try {
      const token = await getToken();
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/integrations`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.has_installation) {
          markDone(2);
        } else {
          setVerifyError("We couldn't detect a linked GitHub App installation. Please install the app first, or refresh if you just completed it.");
        }
      } else {
        setVerifyError("Failed to check installation status. Please try again.");
      }
    } catch (err) {
      setVerifyError("Network error. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <img src="/logo.png" alt="Verto Logo" className="w-6 h-6" />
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
            Follow these simple steps to connect Verto to your GitHub repository. Once installed, Verto will automatically review your pull requests.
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
                    You&apos;re already here! Your Verto account is linked to your GitHub or email via Clerk. Your dashboard is ready to display check results as soon as you install the GitHub App.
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
                  <h2 className="text-base font-bold text-gray-900">Install the Verto GitHub App</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Grant Verto access to your repositories</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 ml-auto transition-transform ${activeStep === 2 ? "rotate-90" : ""}`} />
              </button>
              {activeStep === 2 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-5 space-y-4">
                  <p className="text-sm text-gray-600">
                    To start checking your pull requests, you just need to install the official Verto GitHub App on your repositories.
                  </p>
                  
                  <div className="p-6 bg-gray-50 border border-gray-200 rounded-xl text-center flex flex-col items-center">
                    <GitBranch className="w-10 h-10 text-gray-700 mb-3" />
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Install Verto</h3>
                    <p className="text-sm text-gray-500 mb-5 max-w-md">
                      You can choose to install it on all repositories or only specific ones you want to protect. (If you change your mind on GitHub, just close that tab and return here).
                    </p>
                    <a 
                      href={GITHUB_APP_INSTALL_URL} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm"
                    >
                      Install GitHub App <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <button 
                      onClick={handleVerifyInstallation} 
                      disabled={isVerifying}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-colors"
                    >
                      {isVerifying ? "Verifying..." : "Done, continue >"}
                    </button>
                    {verifyError && (
                      <span className="text-xs font-medium text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                        {verifyError}
                      </span>
                    )}
                  </div>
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
                  <h2 className="text-base font-bold text-gray-900">Watch the magic happen</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Open a PR to trigger your first check</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 ml-auto transition-transform ${activeStep === 3 ? "rotate-90" : ""}`} />
              </button>
              {activeStep === 3 && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-5 space-y-4">
                  <p className="text-sm text-gray-600">
                    That&apos;s it! Zero configuration required. Verto is now listening for pull requests in your installed repositories.
                  </p>
                  
                  <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <h3 className="font-bold text-emerald-800 mb-2">🎉 You&apos;re all set!</h3>
                    <p className="text-sm text-emerald-700 mb-4">
                      Open a new pull request in your repository. Verto will automatically run its AI checks in parallel and post a structured comment directly on the PR with the results.
                    </p>
                    <ul className="space-y-2 text-sm text-emerald-800 font-medium">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4" /> Environment variables validated</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4" /> Database migrations checked</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4" /> Performance issues detected</li>
                    </ul>
                  </div>

                  <button onClick={() => markDone(3)} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors">
                    <CheckCircle2 className="w-4 h-4" /> Mark complete
                  </button>
                </div>
              )}
            </div>

            {/* All done */}
            {completedSteps.length === steps.length && (
              <div className="bg-blue-600 rounded-2xl p-8 text-center shadow-xl shadow-blue-200 animate-in fade-in zoom-in duration-300">
                <div className="text-4xl mb-3">🚀</div>
                <h2 className="text-2xl font-extrabold text-white mb-2">Verto is ready to go!</h2>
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

export default function SetupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>}>
      <SetupContent />
    </Suspense>
  );
}
