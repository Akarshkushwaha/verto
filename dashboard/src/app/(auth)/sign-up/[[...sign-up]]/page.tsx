import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { ShieldCheck, Database, Zap } from "lucide-react";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-white flex">

      {/* ── Left branding panel ── */}
      <div className="hidden lg:flex lg:w-[52%] flex-col justify-between p-12 bg-gray-50 border-r border-gray-200 relative overflow-hidden">
        {/* Subtle dot grid */}
        <div className="absolute inset-0 opacity-50" style={{backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)', backgroundSize: '24px 24px'}} />
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-100/50 rounded-full blur-3xl" />

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2.5 group w-fit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7 text-gray-900">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
              <line x1="12" y1="22" x2="12" y2="15.5"></line>
              <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
              <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
              <line x1="12" y1="2" x2="12" y2="8.5"></line>
            </svg>
            <span className="text-xl font-bold tracking-tight text-gray-900">Verto</span>
          </Link>
        </div>

        {/* Main content */}
        <div className="relative z-10 space-y-10">
          <div>
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
              Stop bad deploys<br />
              <span className="text-blue-600">before they happen.</span>
            </h2>
            <p className="text-gray-500 text-base leading-relaxed max-w-sm">
              AI-powered heuristic checks on every pull request — so your team ships with confidence, every time.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'Environment variable validation' },
              { icon: Database, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', text: 'Database migration safety checks' },
              { icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', text: 'N+1 query & performance detection' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <div className={`w-8 h-8 ${item.bg} border ${item.border} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <span className="text-sm font-medium text-gray-700">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-xs text-gray-400">© 2026 Verto · Built for teams that care about reliability</p>
        </div>
      </div>

      {/* ── Right sign-up panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Mobile logo only */}
        <div className="lg:hidden mb-8">
          <Link href="/" className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-900">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
              <line x1="12" y1="22" x2="12" y2="15.5"></line>
              <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
              <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
              <line x1="12" y1="2" x2="12" y2="8.5"></line>
            </svg>
            <span className="text-xl font-bold tracking-tight text-gray-900">Verto</span>
          </Link>
        </div>

        <div className="w-full max-w-[420px]">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h1>
            <p className="text-sm text-gray-500">Join Verto and ship with confidence</p>
          </div>

          <SignUp
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "w-full shadow-none p-0 bg-transparent border-0",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                header: "hidden",
                socialButtonsBlockButton: "w-full bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium text-sm",
                socialButtonsBlockButtonText: "font-medium",
                dividerLine: "bg-gray-200",
                dividerText: "text-gray-400 text-xs",
                formFieldLabel: "text-sm font-medium text-gray-700",
                formFieldInput: "border border-gray-300 rounded-lg text-gray-900 focus:ring-blue-500 focus:border-blue-500",
                formButtonPrimary: "bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg",
                footerActionLink: "text-blue-600 hover:text-blue-700 font-medium",
                footer: "text-gray-500",
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
