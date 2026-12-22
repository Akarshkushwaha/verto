import type { Metadata } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from "@vercel/analytics/next";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const martian = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-martian", display: "swap" });

export const metadata: Metadata = {
  title: "Verto | The signal before production",
  description:
    "Verto checks every GitHub pull request for risky migrations, missing environment variables, dangerous config changes and N+1 queries before you merge.",
};

const THEME_INIT = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#131311",
          colorBackground: "#ffffff",
          colorText: "#131311",
          colorInputBackground: "#ffffff",
          colorInputText: "#131311",
          borderRadius: "6px",
          fontFamily: "var(--font-archivo), Arial, sans-serif",
        },
      }}
    >
      {/* suppressHydrationWarning: the script below may add the `dark` class before React hydrates. */}
      <html lang="en" className={`scroll-smooth ${archivo.variable} ${martian.variable}`} suppressHydrationWarning>
        <head>
          {/* Apply the saved (or system) theme before first paint, so there is no light flash. */}
          <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        </head>
        <body className="min-h-screen">
          {children}
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
