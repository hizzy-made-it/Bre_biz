import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isAdmin } from "@/lib/auth";
import { json } from "@/lib/http";
import { attachmentDir } from "@/lib/media";
export const runtime = "nodejs";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", pdf: "application/pdf" };

/** Inquiry uploads are private: only a signed-in admin can open them. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await isAdmin())) return json({ error: "Admin sign-in required" }, 401);
  const { name } = await params;
  const match = /^[0-9a-f-]{36}\.(jpg|png|pdf)$/.exec(name);
  if (!match) return json({ error: "Not found" }, 404);
  try {
    const bytes = readFileSync(join(attachmentDir(), name));
    return new Response(bytes, { headers: { "Content-Type": TYPES[match[1]], "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Disposition": `inline; filename="${name}"` } });
  } catch { return json({ error: "Not found" }, 404); }
}
