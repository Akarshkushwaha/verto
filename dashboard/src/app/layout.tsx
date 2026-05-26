import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Verto | Pre-deployment Checklist",
  description: "The missing step between Canary and production",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#10b981",
          colorBackground: "#111827",
          colorText: "#f1f5f9",
          colorInputBackground: "#1f2937",
        },
      }}
    >
      <html lang="en" className="dark scroll-smooth">
        <body className={`${inter.className} min-h-screen bg-gray-950 text-slate-100 antialiased selection:bg-emerald-500/30`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
