"use client";

import { Moon, Sun } from "lucide-react";

/**
 * Light/dark switch. The current theme lives as the `dark` class on <html>
 * (set before paint by the inline script in app/layout.tsx), so this button
 * needs no React state: both icons render and CSS shows the right one.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const toggle = () => {
    const root = document.documentElement;
    root.classList.add("theme-transition");
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      /* storage blocked: theme still switches for this visit */
    }
    window.setTimeout(() => root.classList.remove("theme-transition"), 300);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className={`inline-flex h-11 w-11 flex-none items-center justify-center rounded-md transition-transform hover:-rotate-12 ${className}`}
    >
      <Moon className="h-5 w-5 dark:hidden" />
      <Sun className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
