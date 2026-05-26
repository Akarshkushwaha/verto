import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-gray-900 via-gray-950 to-black border-r border-gray-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">Verto</span>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight">
              Your team's<br />
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
                safety net.
              </span>
            </h1>
            <p className="mt-4 text-gray-400 text-lg leading-relaxed">
              Join engineering teams who use Verto to prevent incidents before they happen.
            </p>
          </div>

          <div className="bg-gray-800/50 rounded-2xl border border-gray-700/50 p-6 space-y-4">
            <p className="text-gray-300 text-sm italic">
              &ldquo;Verto caught a destructive migration that would have taken down our database on a Friday night. It's now mandatory for every PR.&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">AK</div>
              <div>
                <p className="text-white text-sm font-medium">Akarsh Kushwaha</p>
                <p className="text-gray-500 text-xs">Creator of Verto</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-gray-600 text-sm">© 2026 Verto. Built for engineering teams that care about reliability.</p>
        </div>
      </div>

      {/* Right sign-up panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-white">Verto</span>
            </div>
            <h2 className="text-2xl font-bold text-white">Create your account</h2>
            <p className="mt-2 text-gray-400 text-sm">Start protecting your deployments today</p>
          </div>

          <div className="flex justify-center">
            <SignUp
              appearance={{
                variables: {
                  colorPrimary: "#10b981",
                  colorBackground: "#111827",
                  colorText: "#f9fafb",
                  colorTextSecondary: "#9ca3af",
                  colorInputBackground: "#1f2937",
                  colorInputText: "#f9fafb",
                  borderRadius: "0.75rem",
                },
                elements: {
                  card: "bg-gray-900 border border-gray-800 shadow-2xl",
                  headerTitle: "hidden",
                  headerSubtitle: "hidden",
                  socialButtonsBlockButton: "bg-gray-800 border border-gray-700 text-white hover:bg-gray-700",
                  formButtonPrimary: "bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600",
                  footerActionLink: "text-emerald-400 hover:text-emerald-300",
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
