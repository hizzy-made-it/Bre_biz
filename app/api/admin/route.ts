import { changeSite, isRecord, loadSite, updateState, ValidationError, VersionConflict } from "@/lib/site-store";
import { isAdmin } from "@/lib/auth";
import { json, readJson, sameOriginOr403 } from "@/lib/http";
import type { DemoActionRequest } from "@/lib/demo-types";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { attachmentDir } from "@/lib/media";
import { CMS_ACTIONS, updateCmsState } from "@/lib/wr/cms";
export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return json({ error: "Admin sign-in required" }, 401);
  try { return json({ ...loadSite(), stripeReady: Boolean(process.env.STRIPE_SECRET_KEY) }); }
  catch { return json({ error: "Site data is unavailable" }, 500); }
}

export async function POST(request: Request) {
  const body = await readJson(request, 256 * 1024);
  if ("response" in body) return body.response;
  const blocked = sameOriginOr403(request, false);
  if (blocked) return blocked;
  if (!(await isAdmin())) return json({ error: "Admin sign-in required" }, 401);
  const input = body.value;
  if (!isRecord(input) || typeof input.action !== "string" || !isRecord(input.payload) || !Number.isSafeInteger(input.version))
    return json({ error: "Expected action, payload and version" }, 400);
  try {
    let removedFiles: string[] = [];
    const result = changeSite((state) => {
      if (input.action === "deleteSubmission") {
        const rawId = (input.payload as Record<string, unknown>).id;
        const id = typeof rawId === "string" ? rawId.trim() : "";
        const target = state.submissions.find((item) => item.id === id);
        const list = target?.answers.attachments;
        removedFiles = Array.isArray(list) ? list.map((a) => a.split("|")[0]).filter((name) => /^[0-9a-f-]{36}\.(jpg|png|pdf)$/.test(name)) : [];
      }
      if ((CMS_ACTIONS as readonly string[]).includes(input.action as string)) return updateCmsState(state, input.action as string, input.payload);
      return updateState(state, input as DemoActionRequest);
    }, input.version as number);
    // Deleted submissions take their private uploads with them, once the record removal is saved.
    for (const name of removedFiles) {
      // force: true already ignores files that are gone; anything else is logged so it can be removed by hand.
      try { rmSync(join(attachmentDir(), name), { force: true }); } catch (error) { console.error("Could not delete inquiry attachment", name, error instanceof Error ? error.message : error); }
    }
    return json({ ...result, stripeReady: Boolean(process.env.STRIPE_SECRET_KEY) });
  } catch (error) {
    if (error instanceof ValidationError) return json({ error: error.message }, 400);
    if (error instanceof VersionConflict) return json({ error: error.message }, 409);
    return json({ error: "Could not save. Please try again." }, 500);
  }
}
