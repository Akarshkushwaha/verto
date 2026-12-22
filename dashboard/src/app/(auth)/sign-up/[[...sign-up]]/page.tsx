import { SignUp } from "@clerk/nextjs";
import { AuthShell, clerkAppearance } from "@/components/AuthShell";

export default function SignUpPage() {
  return (
    <AuthShell title="Create your account" subtitle="Next you'll connect a GitHub repository.">
      <SignUp appearance={clerkAppearance} fallbackRedirectUrl="/setup" signInFallbackRedirectUrl="/dashboard" />
    </AuthShell>
  );
}
