import { isAdmin } from "@/lib/auth";
import { json } from "@/lib/http";
import { loadSite } from "@/lib/site-store";
import { SERVICE_NAMES } from "@/lib/wr/submissions";
export const runtime = "nodejs";

const cell = (v: string) => {
  // Neutralise spreadsheet formulas and quote every cell.
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** CSV export of website submissions for the owner. */
export async function GET() {
  if (!(await isAdmin())) return json({ error: "Admin sign-in required" }, 401);
  const { state } = loadSite();
  const keys = [...new Set(state.submissions.flatMap((s) => Object.keys(s.answers)))].sort();
  const header = ["Reference", "Received", "Form", "Status", "Name", "Email", "Phone", "Services", "Inquiry consent", "Marketing opt-in", "Emailed", ...keys];
  const rows = state.submissions.map((s) => [
    s.ref, s.createdAt, s.kind, s.status, s.name, s.email, s.phone, s.services.map((k) => SERVICE_NAMES[k] ?? k).join("; "),
    s.inquiryConsent ? "yes" : "no", s.marketingConsent ? "yes" : "no", s.emailedAt ? "yes" : "no",
    ...keys.map((k) => { const v = s.answers[k]; return Array.isArray(v) ? v.join("; ") : v ?? ""; }),
  ]);
  const csv = [header, ...rows].map((r) => r.map((v) => cell(String(v))).join(",")).join("\r\n");
  return new Response("﻿" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="wander-revel-submissions-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}
