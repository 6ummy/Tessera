import type { Metadata } from "next";
import { Inter, Fraunces, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/firebase/auth-context";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-serif", display: "swap", axes: ["SOFT", "WONK", "opsz"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

// metadataBase makes og:image (app/opengraph-image.tsx) resolve to an
// absolute URL — scrapers reject relative ones. Point NEXT_PUBLIC_SITE_URL
// at https://convt.xyz once the domain is cut over.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tessera-ruby.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Convt — One-click AI fund manager",
  description:
    "Five AI fund managers — value, growth, macro, GARP, and a contrarian bear. Follow one and your paper portfolio mirrors their book in one click.",
  openGraph: {
    title: "Convt — One-click AI fund manager",
    description:
      "Five AI fund managers — value, growth, macro, GARP, and a contrarian bear. Follow one and your paper portfolio mirrors their book in one click.",
    siteName: "Convt",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Convt — One-click AI fund manager",
    description: "Five AI fund managers. One click to follow — paper trading only.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
