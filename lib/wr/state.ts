import "server-only";
import type { DemoState } from "../demo-types";
import { loadSite } from "../site-store";

/** Current site state for public pages; null if the database is unavailable (pages fall back to approved defaults). */
export function readState(): DemoState | null {
  try { return loadSite().state; } catch { return null; }
}

/** Today's date in Minnesota, for "upcoming" event lists. */
export function todayInMinnesota(): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return p;
}
export const eventDateLabel = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
export const timeLabel = (t: string) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
