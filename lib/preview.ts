/**
 * Private preview of the full site while Coming Soon is showing.
 * Opening /preview/<PREVIEW_KEY> stores a cookie in that browser and lifts the Coming Soon page for it only.
 * Remove or change PREVIEW_KEY on the Railway service to switch every preview link off.
 */
export const PREVIEW_COOKIE = "wr_preview";
export const PREVIEW_PATH = "/preview/";
export const PREVIEW_SECONDS = 60 * 24 * 60 * 60;

function previewKey(): string {
  const key = (process.env.PREVIEW_KEY ?? "").trim();
  return /^[A-Za-z0-9_-]{24,128}$/.test(key) ? key : "";
}

export function previewKeyValid(supplied: string | undefined): boolean {
  const key = previewKey();
  if (!key || !supplied || supplied.length !== key.length) return false;
  let diff = 0;
  for (let i = 0; i < key.length; i++) diff |= supplied.charCodeAt(i) ^ key.charCodeAt(i);
  return diff === 0;
}
