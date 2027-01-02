import "server-only";
import { createHash, randomUUID } from "node:crypto";
import type { Submission, SubmissionKind } from "../demo-types";
import { SERVICES } from "./content";

export class SubmissionError extends Error {}

type Field = { max: number; list?: boolean; options?: readonly string[] };
const text = (max = 200): Field => ({ max });
const list = (): Field => ({ max: 120, list: true });

/** Answer keys accepted per form. Keys with a service prefix are kept only when that service is selected. */
const INQUIRY_FIELDS: Record<string, Field> = {
  partnerName: text(120), preferredContact: { max: 10, options: ["email", "phone", "text"] },
  eventType: text(60), dateStatus: { max: 12, options: ["confirmed", "flexible", "undecided"] }, date: text(10), month: text(7),
  venueStatus: { max: 20, options: ["booked", "in-mind", "looking", "private-property"] }, venueName: text(160),
  city: text(80), region: text(80), guests: text(20), startTime: text(5), endTime: text(5),
  budget: text(40), vision: text(4000), pinterest: text(500), referral: text(160), notes: text(3000),
  "bartending.tier": text(40), "bartending.hours": text(40), "bartending.prefs": list(), "bartending.station": { max: 10, options: ["yes", "no", "unsure"] },
  "coordination.level": text(40), "coordination.vendors": text(1000), "coordination.extras": list(), "coordination.stage": text(80),
  "private-corporate.needs": list(), "private-corporate.company": text(160), "private-corporate.occasion": text(200),
  "officiant.type": text(60), "officiant.style": text(40), "officiant.extras": list(), "officiant.story": text(3000),
  "decor.needs": list(), "decor.mode": { max: 10, options: ["rent", "purchase", "both", "unsure"] }, "decor.colors": text(300), "decor.budget": text(40), "decor.items": text(2000),
  "markets.types": list(), "markets.vendors": text(40), "markets.idea": text(3000),
};
const PARTNERSHIP_FIELDS: Record<string, Field> = {
  businessName: text(160), category: text(60), website: text(500), social: text(200), collabType: text(60), description: text(3000),
};
const APPLICATION_FIELDS: Record<string, Field> = {
  eventId: text(100), eventTitle: text(140), businessName: text(160), product: text(300), website: text(500), social: text(200),
  location: text(120), boothNeeds: text(1000), notes: text(2000),
};
const VENDOR_FIELDS: Record<string, Field> = {
  businessName: text(160), product: text(200), website: text(500), location: text(120),
};

const SERVICE_KEYS = [...SERVICES.map((s) => s.key), "unsure"];
// No URL/mailto syntax characters, so stored addresses can never smuggle query parameters into links.
// Apostrophes stay allowed in the local part (o'connor@…); admin links encode the address anyway.
const EMAIL = /^[^\s@?&=#%,;/<>"]+@[^\s@?&=#%,;/<>"']+\.[^\s@?&=#%,;/<>"']+$/;

function str(value: unknown, label: string, max: number, required = false): string {
  if (value === undefined || value === null || value === "") {
    if (required) throw new SubmissionError(`Please enter your ${label}.`);
    return "";
  }
  if (typeof value !== "string") throw new SubmissionError(`${label} is invalid.`);
  const v = value.trim();
  if (required && !v) throw new SubmissionError(`Please enter your ${label}.`);
  if (v.length > max) throw new SubmissionError(`${label} must be ${max} characters or fewer.`);
  return v;
}

function pickAnswers(raw: Record<string, unknown>, fields: Record<string, Field>, services: string[]): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const [key, field] of Object.entries(fields)) {
    const prefix = key.includes(".") ? key.split(".")[0] : "";
    // Answers for services the visitor deselected are dropped, even if the browser still sent them.
    if (prefix && !services.includes(prefix)) continue;
    const value = raw[key];
    if (value === undefined || value === null || value === "") continue;
    if (field.list) {
      if (!Array.isArray(value) || value.length > 30) throw new SubmissionError(`${key} is invalid.`);
      const items = value.map((item) => str(item, key, field.max)).filter(Boolean);
      if (items.length) out[key] = items;
      continue;
    }
    const v = str(value, key, field.max);
    if (field.options && !field.options.includes(v)) throw new SubmissionError(`${key} is invalid.`);
    if (v) out[key] = v;
  }
  if (typeof out.date === "string" && !/^\d{4}-\d{2}-\d{2}$/.test(out.date)) throw new SubmissionError("Event date is invalid.");
  if (typeof out.month === "string" && !/^\d{4}-\d{2}$/.test(out.month)) throw new SubmissionError("Event month is invalid.");
  for (const key of ["startTime", "endTime"]) if (typeof out[key] === "string" && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(out[key] as string)) throw new SubmissionError("Event time is invalid.");
  for (const key of ["pinterest", "website"]) if (typeof out[key] === "string" && !/^https?:\/\/\S+$/i.test(out[key] as string)) throw new SubmissionError(`Please enter a full link starting with https:// for ${key === "pinterest" ? "Pinterest" : "your website"}.`);
  return out;
}

function referenceCode() {
  return "WR-" + randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
}

/** Validates a public form submission and returns a new, unsaved Submission. */
export function buildSubmission(kind: SubmissionKind, raw: Record<string, unknown>): Submission {
  const email = str(raw.email, "email", 254, true).toLowerCase();
  if (!EMAIL.test(email)) throw new SubmissionError("Please enter a valid email address.");
  const marketingConsent = raw.marketingConsent === true;
  let name = "", phone = "", services: string[] = [], answers: Record<string, string | string[]> = {}, inquiryConsent = false;

  if (kind === "newsletter") {
    if (raw.optIn !== true) throw new SubmissionError("Please confirm you'd like to receive our emails.");
    name = str(raw.name, "name", 120);
    return finish({ kind, name, email, phone, services, answers, inquiryConsent: false, marketingConsent: true });
  }

  name = str(raw.name, "name", 120, true);
  phone = str(raw.phone, "phone", 40);
  if (raw.inquiryConsent !== true) throw new SubmissionError("Please confirm the acknowledgment so we can reply to you.");
  inquiryConsent = true;

  if (kind === "inquiry") {
    if (!Array.isArray(raw.services) || raw.services.length === 0) throw new SubmissionError("Please choose at least one service, or \"I'm not sure yet\".");
    services = [...new Set(raw.services.map((s) => str(s, "service", 40)))];
    if (services.some((s) => !SERVICE_KEYS.includes(s))) throw new SubmissionError("A selected service is invalid.");
    answers = pickAnswers(raw, INQUIRY_FIELDS, services);
    if (!answers.eventType) throw new SubmissionError("Please choose your event type.");
  } else if (kind === "partnership") {
    answers = pickAnswers(raw, PARTNERSHIP_FIELDS, []);
    if (!answers.businessName) throw new SubmissionError("Please enter your business name.");
  } else if (kind === "application") {
    answers = pickAnswers(raw, APPLICATION_FIELDS, []);
    if (!answers.eventId) throw new SubmissionError("This application isn't linked to an event.");
    if (!answers.businessName) throw new SubmissionError("Please enter your business name.");
    if (raw.agreeTerms !== true) throw new SubmissionError("Please confirm you've read this event's terms.");
    answers.agreedToEventTerms = "yes";
  } else if (kind === "vendor") {
    answers = pickAnswers(raw, VENDOR_FIELDS, []);
    if (!answers.businessName) throw new SubmissionError("Please enter your business name.");
  } else {
    throw new SubmissionError("Unknown form.");
  }
  return finish({ kind, name, email, phone, services, answers, inquiryConsent, marketingConsent });
}

function finish(base: Pick<Submission, "kind" | "name" | "email" | "phone" | "services" | "answers" | "inquiryConsent" | "marketingConsent">): Submission {
  const submission: Submission = { ...base, id: randomUUID(), ref: referenceCode(), status: "New", createdAt: new Date().toISOString(), emailedAt: "", fingerprint: "" };
  submission.fingerprint = fingerprintOf(submission, []);
  return submission;
}

/** Everything the visitor sent, including consents and the content of any uploads. */
export function fingerprintOf(s: Submission, fileHashes: string[]): string {
  return createHash("sha256")
    .update(JSON.stringify([s.kind, s.email, s.name, s.phone, s.services, s.answers, s.inquiryConsent, s.marketingConsent, [...fileHashes].sort()]))
    .digest("hex").slice(0, 32);
}

/** A repeat of the same submission within ten minutes (double click, refresh) is not stored twice. */
export function findDuplicate(existing: Submission[], next: Submission): Submission | undefined {
  const cutoff = Date.now() - 10 * 60 * 1000;
  // A record the visitor has since unsubscribed from is not a completed signup: a renewed opt-in is stored fresh.
  return existing.find((item) => item.fingerprint === next.fingerprint && Date.parse(item.createdAt) > cutoff && !(next.marketingConsent && !item.marketingConsent));
}

export const SERVICE_NAMES: Record<string, string> = Object.fromEntries([...SERVICES.map((s) => [s.key, s.name]), ["unsure", "Not sure yet"]]);
