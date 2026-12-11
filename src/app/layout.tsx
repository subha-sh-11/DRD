import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionConfig } from "motion/react";
import "./globals.css";
import { site } from "@/data/site";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { VideoProvider } from "@/components/providers/VideoProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SessionProvider } from "@/components/account/SessionProvider";

// Jost, the geometric sans of the DRD wordmark, for everything. It ships with the site.
const sans = localFont({
  src: [{ path: "./fonts/jost-normal-300-700.woff2", weight: "300 700", style: "normal" }],
  variable: "--font-jost",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** The site's address, for link previews: set NEXT_PUBLIC_SITE_URL once it has its own domain; until then, its Vercel address. */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3220");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    title: `${site.name} | ${site.tagline}`,
    description: site.description,
    type: "website",
    images: [{ url: "/images/launch/stage.jpg", width: 1920, height: 1080 }],
  },
};

/* Up to a minute for server work on every page: after a message is sent (from the footer, the
   poster or the profile), Claude reviews it and it goes to the team's sheet (src/lib/server/sheet.ts). */
export const maxDuration = 60;

export const viewport: Viewport = {
  themeColor: "#fdfcfa",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <MotionConfig reducedMotion="user">
          <SmoothScroll>
            <VideoProvider>
              <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
                Skip to content
              </a>
              <SessionProvider>
                <Header />
                <main id="main">{children}</main>
                <Footer />
              </SessionProvider>
            </VideoProvider>
          </SmoothScroll>
        </MotionConfig>
      </body>
    </html>
  );
}
