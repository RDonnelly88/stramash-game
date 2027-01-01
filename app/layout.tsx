import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter, Lilita_One } from "next/font/google";

import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PREPAINT } from "@/lib/preferences";

import "./globals.css";

const display = Lilita_One({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-display-face",
});
const sans = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-sans-face" });

// Shared links need absolute addresses for their images
const origin = process.env.VERCEL ? "https://playstramash.vercel.app" : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: "Stramash", template: "%s · Stramash" },
  description: "Daily Scottish football games.",
  openGraph: { siteName: "Stramash", type: "website" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "Stramash" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#5b2a9d" },
    { media: "(prefers-color-scheme: dark)", color: "#1f0e3d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-GB"
      className={`${display.variable} ${sans.variable}`}
      // The inline script sets the player's theme and sound before React arrives
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <Providers>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </Providers>
        {/* Counts visits, without cookies. Vercel serves its script, so there's nothing to load anywhere else */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
