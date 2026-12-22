"use client";

import Link from "next/link";
import { SignOutButton, useUser } from "@clerk/nextjs";

export function NavbarActions() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) return <div className="h-11 w-24" />;

  if (isSignedIn) {
    return (
      <>
        <SignOutButton redirectUrl="/">
          <button className="hidden min-h-11 px-3 font-semibold hover:underline sm:block">Log out</button>
        </SignOutButton>
        <Link href="/dashboard" className="btn btn-coal">Dashboard</Link>
      </>
    );
  }

  return (
    <>
      <Link href="/sign-in" className="hidden min-h-11 items-center px-3 font-semibold hover:underline sm:flex">Log in</Link>
      <Link href="/sign-up" className="btn btn-coal">Sign up free</Link>
    </>
  );
}
