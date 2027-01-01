import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import "./brand.css";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  title: { default: "Wander & Revel Event Services | Minnesota & Beyond", template: "%s | Wander & Revel Event Services" },
  // Search engine ownership verification (added on main, Dec 2026).
  verification: { other: { "msvalidate.01": "FF37A7E97FE848137E831231ECFE3534" }, google: "RNqnziYWUfs9f4vJExnyrceLj9Fvq-8kSdJD3lXdPV4" },
  description: "A Place for Every Story. Personalized mobile bartending, wedding and event coordination, officiant services, décor and rentals, private and corporate events, and community markets in Minnesota & Beyond.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Wander & Revel Event Services",
    title: "Wander & Revel Event Services | Minnesota & Beyond",
    description: "A Place for Every Story. Personalized event services in Minnesota & Beyond.",
    images: [{ url: "/images/wander-revel-logo.png", alt: "Wander & Revel Event Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wander & Revel Event Services | Minnesota & Beyond",
    description: "A Place for Every Story. Personalized event services in Minnesota & Beyond.",
    images: ["/images/wander-revel-logo.png"],
  },
  // PNG favicon and Apple touch icon come from app/icon.tsx and app/apple-icon.tsx.
};

/** Fit the device width; pinch-zoom stays available. 16px fields stop iOS tap-zoom. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <Script src="/site-metrics.js" strategy="afterInteractive" />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
