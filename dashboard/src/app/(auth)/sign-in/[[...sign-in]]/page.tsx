import { SignIn } from "@clerk/nextjs";
import { AuthShell, clerkAppearance } from "@/components/AuthShell";

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to see your board.">
      <SignIn appearance={clerkAppearance} fallbackRedirectUrl="/dashboard" signUpFallbackRedirectUrl="/setup" />
    </AuthShell>
  );
}
