import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadSite } from "../site-store";
import type { Highlight } from "../demo-types";
import type { Photo } from "@/components/wr/Gallery";

export const GALLERY_FILTERS = ["Weddings", "Bartending", "Celebrations", "Décor", "Markets"];
const FILTER: Record<string, string> = {
  Weddings: "Weddings",
  "Bar Service": "Bartending", "Mobile bar services": "Bartending",
  "Decor & Rentals": "Décor", "Event details": "Décor",
  "Community Events": "Markets", Markets: "Markets",
};
const toPhoto = (h: Highlight): Photo => ({ id: h.id, src: h.image, title: h.title, filter: FILTER[h.category] ?? "Celebrations" });

/** Actual event portfolio: photos the owner marked as from Wander & Revel's own events. */
export function portfolioPhotos(): Photo[] {
  try { return loadSite().state.highlights.filter((h) => h.inspiration === false).map(toPhoto); } catch { return []; }
}
/** Inspiration imagery: everything not marked as own work. Must be authorized and is always labeled. */
export function inspirationPhotos(): Photo[] {
  try { return loadSite().state.highlights.filter((h) => h.inspiration !== false).map((h) => ({ ...toPhoto(h), credit: "Inspiration" })); } catch { return []; }
}

/** Owner-supplied black-and-white founder portrait. Shown only once the original file is added to public/images. */
export const FOUNDER_PORTRAIT = "/images/founder-breanna.jpg";
export function founderPortraitAvailable() { return existsSync(join(process.cwd(), "public", FOUNDER_PORTRAIT)); }
