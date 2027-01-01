import "../site.css";
import Script from "next/script";
import { Header } from "@/components/wr/Header";
import { Footer } from "@/components/wr/Footer";
import type { Metadata } from "next";
import { comingSoon } from "@/lib/maintenance";
import { Analytics } from "@/components/wr/Analytics";

/** GA_MEASUREMENT_ID (G-XXXX) turns on consent-gated Google Analytics; GOOGLE_SITE_VERIFICATION adds the Search Console tag. */
const gaId = () => { const v = process.env.GA_MEASUREMENT_ID ?? ""; return /^G-[A-Z0-9]{4,20}$/.test(v) && !process.env.STAGING_PASSWORD ? v : ""; };

export async function generateMetadata(): Promise<Metadata> {
  const google = process.env.GOOGLE_SITE_VERIFICATION;
  return google ? { verification: { google, other: { "msvalidate.01": "FF37A7E97FE848137E831231ECFE3534" } } } : {};
}

export const dynamic = "force-dynamic";

/** Public website shell. While MAINTENANCE_MODE is on, visitors without the private preview link get the Coming Soon page on its own. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  if (await comingSoon()) return <>{children}<Script src="/site-metrics.js" strategy="afterInteractive" /></>;
  const ga = gaId();
  return (
    <div className="wrs">
      <a className="s-skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      {ga && <Analytics id={ga} />}
    </div>
  );
}
