/**
 * Maintenance mode: set MAINTENANCE_MODE=on (or 1/true) on the Railway service to show the
 * "coming soon" page at /. Remove the variable or set it to off to bring the full site back.
 * /admin, /portal and the API keep working while it is on.
 */
export function maintenanceMode(): boolean {
  return /^(1|on|true|yes)$/i.test((process.env.MAINTENANCE_MODE ?? "").trim());
}
