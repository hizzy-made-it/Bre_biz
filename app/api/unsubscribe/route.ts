import { unsubscribeTokenValid } from "@/lib/auth";
import { changeSite } from "@/lib/site-store";
export const runtime = "nodejs";

const page = (title: string, body: string, status = 200) => new Response(
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:Helvetica,Arial,sans-serif;background:#F6F2E9;color:#282925;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px"><main style="max-width:480px;text-align:center"><h1 style="font-weight:700">${title}</h1><p style="line-height:1.6">${body}</p><p><a href="/" style="color:#49563E">Return to Homepage</a></p></main></body></html>`,
  { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
);

/** One-click unsubscribe from marketing emails. GET shows a confirm button; POST applies it. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const e = url.searchParams.get("e") ?? ""; const t = url.searchParams.get("t") ?? "";
  if (!e || !t || !unsubscribeTokenValid(e, t)) return page("Link not valid", "This unsubscribe link isn't valid. Email info@wanderandrevelevents.com and we'll remove you.", 400);
  return page("Unsubscribe", `<form method="post"><input type="hidden" name="e" value="${e.replace(/"/g, "&quot;")}"><input type="hidden" name="t" value="${t.replace(/"/g, "&quot;")}"><button style="min-height:48px;padding:0 24px;border:0;border-radius:999px;background:#49563E;color:#fff;font-size:16px;font-weight:600;cursor:pointer">Unsubscribe me</button></form>`);
}

export async function POST(request: Request) {
  let e = "", t = "";
  try { const form = await request.formData(); e = String(form.get("e") ?? ""); t = String(form.get("t") ?? ""); } catch { /* invalid */ }
  if (!e || !t || !unsubscribeTokenValid(e, t)) return page("Link not valid", "This unsubscribe link isn't valid.", 400);
  const email = e.toLowerCase();
  changeSite((state) => ({ ...state, submissions: state.submissions.map((s) => s.email === email ? { ...s, marketingConsent: false, ...(s.kind === "newsletter" ? { status: "Closed" as const } : {}) } : s) }));
  return page("You're unsubscribed", "You won't receive marketing emails from Wander &amp; Revel. We'll still reply to any inquiry you send.");
}
