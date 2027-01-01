import { createHash, randomUUID } from "node:crypto";
import { closeSync, openSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { changeSite, isRecord } from "@/lib/site-store";
import { clientKey, recordFailure, tooManyAttempts } from "@/lib/auth";
import { json, sameOriginOr403 } from "@/lib/http";
import { attachmentDir, sniffImage } from "@/lib/media";
import { buildSubmission, findDuplicate, fingerprintOf, SubmissionError } from "@/lib/wr/submissions";
import { sendSubmissionEmails } from "@/lib/wr/email";
import type { Submission, SubmissionKind } from "@/lib/demo-types";
export const runtime = "nodejs";

const KINDS: SubmissionKind[] = ["inquiry", "partnership", "vendor", "application", "newsletter"];
const MAX_FILES = 3;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_BODY_BYTES = MAX_FILES * MAX_FILE_BYTES + 256 * 1024;

/** Reads at most MAX_BODY_BYTES of the actual body, whatever Content-Length claims (or omits). */
async function readLimited(request: Request): Promise<Uint8Array<ArrayBuffer> | null> {
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}

function sniffAttachment(bytes: Uint8Array): string | null {
  const image = sniffImage(bytes);
  if (image === "jpg" || image === "png") return image;
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return "pdf"; // %PDF
  return null;
}

/** Public website forms: inquiry, partnership, vendor interest and newsletter. */
export async function POST(request: Request) {
  const blocked = sameOriginOr403(request);
  if (blocked) return blocked;
  const bucket = `submit:${clientKey(request)}`;
  if (tooManyAttempts(bucket, 12)) return json({ error: "Too many submissions from this connection. Please try again later." }, 429);
  recordFailure(bucket); // every attempt counts toward the limit, accepted or not
  const tooLarge = () => json({ error: "Your files are too large. Please keep uploads under 8 MB each." }, 413);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return tooLarge();
  const bytes = await readLimited(request);
  if (!bytes) return tooLarge();

  let form: FormData;
  try { form = await new Response(bytes as Uint8Array<ArrayBuffer>, { headers: { "Content-Type": request.headers.get("content-type") ?? "" } }).formData(); }
  catch { return json({ error: "We couldn't read the form. Please try again." }, 400); }
  let raw: unknown;
  try { raw = JSON.parse(String(form.get("data") ?? "")); } catch { return json({ error: "We couldn't read the form. Please try again." }, 400); }
  if (!isRecord(raw)) return json({ error: "We couldn't read the form. Please try again." }, 400);
  if (typeof raw.website_hp === "string" && raw.website_hp) return json({ ok: true, ref: "WR-RECEIVED" }); // honeypot
  const kind = raw.kind as SubmissionKind;
  if (!KINDS.includes(kind)) return json({ error: "Unknown form." }, 400);

  let submission: Submission;
  try { submission = buildSubmission(kind, raw); }
  catch (error) {
    if (error instanceof SubmissionError) return json({ error: error.message }, 400);
    return json({ error: "Please check the form and try again." }, 400);
  }

  // Validate every upload before writing any of them.
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length && kind !== "inquiry") return json({ error: "Uploads aren't accepted on this form." }, 400);
  if (files.length > MAX_FILES) return json({ error: `Please upload up to ${MAX_FILES} files.` }, 400);
  const prepared: { name: string; bytes: Uint8Array; original: string }[] = [];
  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) return json({ error: `${file.name} is larger than 8 MB.` }, 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = sniffAttachment(bytes);
    if (!ext) return json({ error: `${file.name} isn't a JPG, PNG or PDF.` }, 400);
    prepared.push({ name: `${randomUUID()}.${ext}`, bytes, original: file.name.slice(0, 120) });
  }
  submission.fingerprint = fingerprintOf(submission, prepared.map((f) => createHash("sha256").update(f.bytes).digest("hex")));

  let saved: Submission;
  let duplicate = false;
  const written: string[] = [];
  try {
    const dir = prepared.length ? attachmentDir() : "";
    const result = changeSite((state) => {
      if (kind === "application") {
        // Applications only for published events that are accepting them; the title is taken from the event itself.
        const event = state.calendar.find((e) => e.id === submission.answers.eventId && e.published && e.applicationsOpen);
        if (!event) throw new SubmissionError("Applications for this event aren't open.");
        submission.answers.eventTitle = `${event.title} (${event.date})`;
      }
      const existing = findDuplicate(state.submissions, submission);
      if (existing) { duplicate = true; saved = existing; return state; }
      for (const file of prepared) {
        // Record the file as soon as it exists, so a failed write is still cleaned up.
        const path = join(dir, file.name);
        const fd = openSync(path, "wx");
        written.push(path);
        // writeFileSync on a descriptor writes every byte or throws (writeSync may write fewer).
        try { writeFileSync(fd, file.bytes); } finally { closeSync(fd); }
      }
      if (prepared.length) submission.answers.attachments = prepared.map((f) => `${f.name}|${f.original}`);
      saved = submission;
      return { ...state, submissions: [submission, ...state.submissions] };
    });
    void result;
  } catch (error) {
    // Uploads are not part of the database transaction: remove any written before the failure.
    for (const path of written) { try { rmSync(path, { force: true }); } catch { /* best effort */ } }
    if (error instanceof SubmissionError) return json({ error: error.message }, 400);
    return json({ error: "We couldn't save your submission. Please try again or email us directly." }, 500);
  }

  // Stored first; email runs in the background and never delays the visitor's confirmation.
  if (!duplicate) {
    const stored = saved!;
    void sendSubmissionEmails(stored).then((sent) => {
      if (!sent) return;
      try { changeSite((state) => ({ ...state, submissions: state.submissions.map((s) => s.id === stored.id ? { ...s, emailedAt: new Date().toISOString() } : s) })); } catch { /* status only */ }
    }).catch(() => { /* logged in sendSubmissionEmails */ });
  }
  return json({ ok: true, ref: saved!.ref });
}
