"use client";

import Link from "next/link";
import { SignOutButton, useUser } from "@clerk/nextjs";
import { LogOut, LayoutDashboard } from "lucide-react";

export function NavbarActions() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) return <div className="w-32 h-9 bg-gray-100 rounded-lg animate-pulse" />;

  if (isSignedIn) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </Link>
        <SignOutButton redirectUrl="/">
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors shadow-sm">
            <LogOut className="w-3.5 h-3.5" />
            Log out
          </button>
        </SignOutButton>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/sign-in" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
        Log in
      </Link>
      <Link href="/sign-up" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
        Sign up free
      </Link>
    </div>
  );
}
