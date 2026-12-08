import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { SERVICES, servicePath } from "@/lib/wr/content";
import { maintenanceMode } from "@/lib/maintenance";
import { readState, todayInMinnesota } from "@/lib/wr/state";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  if (maintenanceMode()) return [{ url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 }];
  const pages: [string, number][] = [
    ["/", 1], ["/about", 0.8], ...SERVICES.map((s): [string, number] => [servicePath(s), 0.9]),
    ["/gallery", 0.7], ["/gallery/inspiration", 0.5], ["/rentals", 0.5], ["/events", 0.6], ["/partnerships", 0.5],
    ["/faq", 0.6], ["/contact", 0.8], ["/privacy", 0.2], ["/terms", 0.2],
  ];
  const today = todayInMinnesota();
  const events = (readState()?.calendar ?? []).filter((e) => e.published && e.date >= today).map((e): [string, number] => [`/events/${e.id}`, 0.5]);
  return [...pages, ...events].map(([path, priority]) => ({ url: `${SITE_URL}${path}`, changeFrequency: "monthly", priority }));
}
