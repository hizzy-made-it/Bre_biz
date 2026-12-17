import "../site.css";
import { Header } from "@/components/wr/Header";
import { Footer } from "@/components/wr/Footer";
import type { Metadata } from "next";
import { maintenanceMode } from "@/lib/maintenance";
import { Analytics } from "@/components/wr/Analytics";

/** GA_MEASUREMENT_ID (G-XXXX) turns on consent-gated Google Analytics; GOOGLE_SITE_VERIFICATION adds the Search Console tag. */
const gaId = () => { const v = process.env.GA_MEASUREMENT_ID ?? ""; return /^G-[A-Z0-9]{4,20}$/.test(v) && !process.env.STAGING_PASSWORD ? v : ""; };

export async function generateMetadata(): Promise<Metadata> {
  const google = process.env.GOOGLE_SITE_VERIFICATION;
  return google ? { verification: { google } } : {};
}

export const dynamic = "force-dynamic";

/** Public website shell. While MAINTENANCE_MODE is on, pages render bare (the proxy sends visitors to the Coming Soon page). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const ga = gaId();
  if (maintenanceMode()) return <div className="wrs s-soon">{children}{ga && <Analytics id={ga} />}</div>;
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
