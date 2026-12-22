import { SignUp } from "@clerk/nextjs";
import { AuthShell, clerkAppearance } from "@/components/AuthShell";

export default function SignUpPage() {
  return (
    <AuthShell title="Create your account" subtitle="It's free. Next you'll connect a GitHub repository.">
      <SignUp appearance={clerkAppearance} />
    </AuthShell>
  );
}
