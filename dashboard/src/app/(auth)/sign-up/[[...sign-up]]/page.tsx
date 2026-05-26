import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-8 left-8">
        <Link href="/" className="flex items-center gap-2 group">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-900 group-hover:text-blue-600 transition-colors">
            <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
            <line x1="12" y1="22" x2="12" y2="15.5"></line>
            <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
            <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
            <line x1="12" y1="2" x2="12" y2="8.5"></line>
          </svg>
          <span className="text-xl font-bold tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">Verto</span>
        </Link>
      </div>

      <div className="w-full max-w-md space-y-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Create your account</h2>
          <p className="mt-2 text-gray-500 text-sm">Join Verto and ship with confidence</p>
        </div>

        <div className="flex justify-center">
          <SignUp
            appearance={{
              elements: {
                card: "bg-white border border-gray-200 shadow-sm rounded-xl",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                socialButtonsBlockButton: "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50",
                formButtonPrimary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm",
                footerActionLink: "text-blue-600 hover:text-blue-700 font-medium",
                identityPreviewEditButton: "text-blue-600",
                formFieldLabel: "text-gray-700",
                formFieldInput: "border-gray-300 focus:border-blue-500 focus:ring-blue-500",
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
