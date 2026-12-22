import { ThemeToggle } from "@/components/ThemeToggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeToggle className="absolute right-3 top-3 z-50 max-lg:text-coal" />
      {children}
    </>
  );
}
