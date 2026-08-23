import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from "@vercel/analytics/react";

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
          colorPrimary: "#2563eb",
          colorBackground: "#ffffff",
          colorText: "#111827",
          colorInputBackground: "#ffffff",
          colorInputText: "#111827",
        },
      }}
    >
      <html lang="en" className="scroll-smooth">
        <body className="min-h-screen bg-gray-50 text-gray-900 antialiased selection:bg-blue-500/30">
          {children}
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
