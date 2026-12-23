import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import "./brand.css";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Minnesota Wedding & Event Services | Wander & Revel",
  description: "A Place for Every Story. Thoughtful wedding coordination, mobile bartending, private events, styling, and customized event support.",
  verification: { other: { "msvalidate.01": "FF37A7E97FE848137E831231ECFE3534" }, google: "RNqnziYWUfs9f4vJExnyrceLj9Fvq-8kSdJD3lXdPV4" },
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Wander & Revel Event Services",
    title: "Minnesota Wedding & Event Services | Wander & Revel",
    description: "Thoughtful wedding coordination, mobile bartending, private events, styling, and customized event support.",
    images: [{ url: "/images/wander-revel-logo.png", alt: "Wander & Revel Event Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Minnesota Wedding & Event Services | Wander & Revel",
    description: "Thoughtful wedding coordination, mobile bartending, private events, styling, and customized event support.",
    images: ["/images/wander-revel-logo.png"],
  },
  // PNG favicon and Apple touch icon come from app/icon.tsx and app/apple-icon.tsx.
};

/** Fit the device width; pinch-zoom stays available. 16px fields stop iOS tap-zoom. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7F3EA",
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
