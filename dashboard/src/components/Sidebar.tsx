"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, SignOutButton, useUser } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Wordmark } from "@/components/Mark";

const STOPS = [
  { name: "Overview", href: "/dashboard" },
  { name: "History", href: "/dashboard/history" },
  { name: "Settings", href: "/dashboard/settings" },
];

/** Navigation drawn as a line map: three stops, and a train parked at the current one. */
export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();
  const at = STOPS.findIndex((s) => s.href === pathname);

  return (
    <aside className="on-livery flex flex-none flex-col bg-livery text-coal lg:h-screen lg:w-[248px]">
      <div className="flex items-center justify-between py-3 pl-4 pr-2 lg:px-6 lg:pb-8 lg:pt-6">
        <Link href="/" aria-label="Verto home"><Wordmark /></Link>
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <UserButton />
        </div>
      </div>

      <nav aria-label="Dashboard" className="relative flex lg:flex-col lg:px-6">
        <span className="absolute left-[40px] top-7 hidden h-28 w-2.5 bg-coal lg:block" aria-hidden="true" />
        {at >= 0 && (
          <span
            className="absolute left-[31px] top-[10px] z-10 hidden h-9 w-7 rounded-lg border-[4px] border-coal bg-white transition-transform duration-500 ease-[cubic-bezier(.5,0,.2,1.1)] lg:block"
            style={{ transform: `translateY(${at * 56}px)` }}
            aria-hidden="true"
          >
            <span className="absolute inset-x-[3px] top-[4px] h-2.5 rounded-[2px] bg-coal" />
          </span>
        )}
        {STOPS.map((s, i) => (
          <Link
            key={s.href}
            href={s.href}
            aria-current={i === at ? "page" : undefined}
            className={`relative flex min-h-12 flex-1 items-center justify-center border-b-4 text-[16px] lg:h-14 lg:flex-none lg:justify-start lg:border-0 lg:pl-14 lg:text-[18px] ${
              i === at ? "border-coal font-extrabold" : "border-transparent font-medium hover:underline"
            }`}
          >
            <span className="absolute left-[9px] hidden h-6 w-6 rounded-full border-[6px] border-coal bg-white lg:block" aria-hidden="true" />
            {s.name}
          </Link>
        ))}
      </nav>

      <div className="mt-auto hidden px-6 pb-5 lg:block">
        <div className="flex items-center gap-3">
          <UserButton appearance={{ elements: { avatarBox: "w-9 h-9" } }} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold leading-tight">{user?.firstName || "Developer"}</p>
            <p className="truncate text-[14px]">{user?.primaryEmailAddress?.emailAddress || ""}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <SignOutButton redirectUrl="/">
            <button className="min-h-11 font-semibold hover:underline">Sign out</button>
          </SignOutButton>
          <ThemeToggle className="-mr-2" />
        </div>
      </div>
    </aside>
  );
}
