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
          colorPrimary: "#2563eb",
          colorBackground: "#ffffff",
          colorText: "#111827",
          colorInputBackground: "#ffffff",
          colorInputText: "#111827",
        },
      }}
    >
      <html lang="en" className="scroll-smooth">
        <body className={`${inter.className} min-h-screen bg-gray-50 text-gray-900 antialiased selection:bg-blue-500/30`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
