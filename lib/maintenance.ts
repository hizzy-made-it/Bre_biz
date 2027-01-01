import { cookies } from "next/headers";
import { PREVIEW_COOKIE, previewKeyValid } from "./preview";

/**
 * Maintenance mode: set MAINTENANCE_MODE=on (or 1/true) on the Railway service to show the
 * "coming soon" page at /. Remove the variable or set it to off to bring the full site back.
 * /admin, /portal and the API keep working while it is on.
 */
export function maintenanceMode(): boolean {
  return /^(1|on|true|yes)$/i.test((process.env.MAINTENANCE_MODE ?? "").trim());
}

/** True when this visitor should see Coming Soon: maintenance is on and their browser has no valid preview cookie. */
export async function comingSoon(): Promise<boolean> {
  if (!maintenanceMode()) return false;
  return !previewKeyValid((await cookies()).get(PREVIEW_COOKIE)?.value);
}
