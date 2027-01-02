import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, PREVIEW_PATH, PREVIEW_SECONDS, previewKeyValid } from "./lib/preview";

/**
 * 1. Staging protection: when STAGING_PASSWORD is set, every page and API needs HTTP Basic auth
 *    (any username) and responses carry X-Robots-Tag: noindex. Health checks and webhooks stay open.
 * 2. Maintenance (Coming Soon): when MAINTENANCE_MODE is on, public pages redirect to "/" (the
 *    Coming Soon page). Admin, portal and API keep working.
 * 3. Private preview: /preview/<PREVIEW_KEY> sets a cookie that lifts Coming Soon for that browser.
 *    Previewed pages carry X-Robots-Tag: noindex.
 */
const OPEN_PATHS = ["/api/health", "/api/stripe/webhook", "/api/unsubscribe"];
const MAINTENANCE_ALLOWED = [/^\/$/, /^\/admin/, /^\/portal/, /^\/api\//];

function stagingAuthorized(request: NextRequest, password: string) {
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ")) return false;
  try {
    const bytes = Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const supplied = decoded.slice(decoded.indexOf(":") + 1);
    if (supplied.length !== password.length) return false;
    let diff = 0;
    for (let i = 0; i < supplied.length; i++) diff |= supplied.charCodeAt(i) ^ password.charCodeAt(i);
    return diff === 0;
  } catch { return false; }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const staging = process.env.STAGING_PASSWORD ?? "";
  if (staging && !OPEN_PATHS.includes(pathname) && !stagingAuthorized(request, staging)) {
    return new NextResponse("Staging site: sign in to continue.", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Wander & Revel staging", charset="UTF-8"', "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" },
    });
  }
  const maintenance = /^(1|on|true|yes)$/i.test((process.env.MAINTENANCE_MODE ?? "").trim());
  if (pathname.startsWith(PREVIEW_PATH)) {
    const key = pathname.slice(PREVIEW_PATH.length);
    const redirect = NextResponse.redirect(new URL("/", request.url), 307);
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    redirect.headers.set("Cache-Control", "no-store");
    redirect.headers.set("Referrer-Policy", "no-referrer");
    if (maintenance && previewKeyValid(key)) {
      redirect.cookies.set(PREVIEW_COOKIE, key, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: PREVIEW_SECONDS });
    }
    return redirect;
  }
  const previewing = maintenance && previewKeyValid(request.cookies.get(PREVIEW_COOKIE)?.value);
  if (maintenance && !previewing && !MAINTENANCE_ALLOWED.some((rule) => rule.test(pathname))) {
    return NextResponse.redirect(new URL("/", request.url), 307);
  }
  const response = NextResponse.next();
  if (staging || previewing) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  // Skip Next.js internals and static files (anything with a file extension).
  // API routes always run through the proxy, even ones ending in a file extension (e.g. /api/media/<id>.webp).
  matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)", "/api/:path*"],
};
