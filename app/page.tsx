import type { Metadata } from "next";
import SiteApp from "@/components/site/SiteApp";
import MaintenancePage from "@/components/site/MaintenancePage";
import { loadSite, publicSite } from "@/lib/site-store";
import { maintenanceMode } from "@/lib/maintenance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  if (!maintenanceMode()) return {};
  return { title: "Minnesota Wedding & Event Services | Wander & Revel" };
}

export default function Page() {
  const site = publicSite(loadSite().state);
  if (maintenanceMode()) return <MaintenancePage content={site.content} />;
  return <SiteApp initial={site} />;
}
