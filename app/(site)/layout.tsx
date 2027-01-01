import "../site.css";
import { Header } from "@/components/wr/Header";
import { Footer } from "@/components/wr/Footer";
import { maintenanceMode } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

/** Public website shell. While MAINTENANCE_MODE is on, pages render bare (the proxy sends visitors to the Coming Soon page). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  if (maintenanceMode()) return <div className="wrs s-soon">{children}</div>;
  return (
    <div className="wrs">
      <a className="s-skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
