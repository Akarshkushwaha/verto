import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Wordmark } from "@/components/Mark";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <header className="on-livery bg-livery px-[max(5vw,16px)] pb-10 pt-4 text-coal">
        <div className="mx-auto max-w-[1080px]">
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Verto home"><Wordmark /></Link>
            <ThemeToggle />
          </div>
          <h1 className="display mt-14 text-[clamp(40px,7vw,84px)]">{title}</h1>
          <p className="mt-4 text-[17px]">Last updated: {updated}</p>
        </div>
      </header>
      <main className="px-[max(5vw,16px)] pb-24">
        <div className="mx-auto max-w-[1080px]">
          <div className="legal max-w-[68ch] text-[17px] leading-relaxed">{children}</div>
          <Link href="/" className="btn mt-14">Back to home</Link>
        </div>
      </main>
    </>
  );
}
