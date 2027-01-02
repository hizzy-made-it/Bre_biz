import "server-only";
import type { Submission } from "../demo-types";
import { BRAND } from "./content";
import { SERVICE_NAMES } from "./submissions";
import { SITE_URL } from "../site-url";
import { unsubscribeToken } from "../auth";

/**
 * Transactional email through Resend's HTTP API (no SDK dependency).
 * Enabled only when RESEND_API_KEY and EMAIL_FROM are set (EMAIL_FROM must be on a domain verified
 * in Resend, e.g. "Wander & Revel <hello@wanderandrevelevents.com>"). BUSINESS_EMAIL receives the
 * owner notification (defaults to the public business email). Submissions are stored first; email
 * is best-effort and never blocks the visitor's confirmation.
 */
export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const firstName = (name: string) => (name.trim().split(/\s+/)[0] || "there").slice(0, 60);

type Template = { subject: string; greeting: string | null; body: string[] };

const ACK: Record<string, Template> = {
  inquiry: {
    subject: "Every story begins somewhere — thank you for reaching out!",
    greeting: "Hi {name},",
    body: [
      "Thank you so much for reaching out to Wander & Revel Event Services! We're excited to learn more about your upcoming celebration and appreciate you taking the time to share your vision with us.",
      "Your inquiry has been received, and we'll be reviewing the details you've provided to better understand your needs and how we can help. Whether you're just beginning to explore ideas or already have a vision in mind, we're looking forward to being part of the conversation.",
      "We'll be in touch soon!",
    ],
  },
  decor: {
    subject: "Let's create something beautiful!",
    greeting: "Hi {name},",
    body: [
      "Thank you for sharing your décor and styling inspiration with us! We believe some of the most beautiful celebrations come together through the little details that make them personal.",
      "We'll review your requested items, inspiration, preferred aesthetic and event details to explore rental availability, custom sourcing and styling opportunities. We're looking forward to helping bring your vision to life.",
    ],
  },
  partnership: {
    subject: "Good things happen together — let's connect!",
    greeting: "Hi {name},",
    body: [
      "Thank you for your interest in connecting with Wander & Revel Event Services! We genuinely love meeting new people, discovering talented businesses and exploring opportunities to collaborate.",
      "We've received your partnership inquiry and look forward to learning more about your business and the possibilities of working together. There's something special about what we can create when we support one another.",
      "Looking forward to connecting!",
    ],
  },
  vendor: {
    subject: "Welcome to our growing community of makers and small businesses!",
    greeting: "Hi {name},",
    body: [
      "We're so happy you're here! Thank you for joining the Wander & Revel vendor interest list. Supporting small businesses, talented makers and local entrepreneurs is something we're incredibly passionate about.",
      "We'll keep you informed about relevant upcoming craft fairs, artisan markets and collaborative event opportunities. Joining our interest list does not guarantee a vendor space, but you'll have the opportunity to learn about upcoming applications as they become available.",
      "We look forward to getting to know you and your business!",
    ],
  },
  application: {
    subject: "We've received your vendor application!",
    greeting: "Hi {name},",
    body: [
      "Thank you for applying to be part of this Wander & Revel event! Supporting small businesses, talented makers and local entrepreneurs is something we're incredibly passionate about.",
      "We'll review your application and be in touch. Submitting an application does not guarantee a vendor space; fees, requirements and cancellations are specific to this event.",
      "We look forward to getting to know you and your business!",
    ],
  },
  newsletter: {
    subject: "Welcome to Wander & Revel — we're glad you're here!",
    greeting: "Welcome!",
    body: [
      "We're so happy to have you as part of the Wander & Revel community. From celebration inspiration and thoughtful event details to upcoming artisan markets, small business collaborations and community gatherings, we're excited to share what's happening along the way.",
      "Here's to meaningful moments, new connections and finding more reasons to celebrate.",
    ],
  },
};

function templateFor(s: Submission): Template {
  // One consolidated acknowledgment per inquiry; décor-only inquiries get the décor message.
  if (s.kind === "inquiry" && s.services.length === 1 && s.services[0] === "decor") return ACK.decor;
  return ACK[s.kind];
}

function layout(inner: string, footer = "") {
  return `<!doctype html><html><body style="margin:0;background:#F6F2E9;font-family:Helvetica,Arial,sans-serif;color:#282925">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #C9BBA8;border-radius:16px">
<tr><td align="center" style="padding:28px 28px 8px"><img src="${SITE_URL}/images/wander-revel-logo.png" width="180" alt="Wander &amp; Revel Event Services" style="display:block;height:auto"></td></tr>
<tr><td style="padding:8px 32px 28px;font-size:16px;line-height:1.6">${inner}</td></tr>
</table>${footer}</td></tr></table></body></html>`;
}

const SIGNATURE = `<p style="margin:24px 0 0">Warmly,<br><strong>Breanna</strong><br>Founder &amp; Owner<br>${esc(BRAND.name)}<br><em style="font-family:Georgia,serif;color:#49563E">${esc(BRAND.tagline)}</em><br>${esc(BRAND.location)}<br><a href="${SITE_URL}" style="color:#49563E">${esc(SITE_URL.replace(/^https?:\/\//, ""))}</a> · <a href="mailto:${BRAND.email}" style="color:#49563E">${BRAND.email}</a></p>`;

export function acknowledgment(s: Submission) {
  const t = templateFor(s);
  const greeting = t.greeting ? `<p>${esc(t.greeting.replace("{name}", firstName(s.name)))}</p>` : "";
  const footer = s.marketingConsent
    ? `<p style="font-size:13px;color:#555;margin:16px 0 0">You're receiving this because you signed up at ${esc(SITE_URL.replace(/^https?:\/\//, ""))}. <a href="${SITE_URL}/api/unsubscribe?e=${encodeURIComponent(s.email)}&t=${unsubscribeToken(s.email)}" style="color:#49563E">Unsubscribe</a></p>`
    : "";
  return { subject: t.subject, html: layout(greeting + t.body.map((p) => `<p>${esc(p)}</p>`).join("") + SIGNATURE, footer) };
}

export function ownerNotification(s: Submission) {
  const label = { inquiry: "New inquiry", partnership: "New partnership inquiry", vendor: "New vendor interest", application: "New vendor application", newsletter: "New email subscriber" }[s.kind];
  const rows: [string, string][] = [["Reference", s.ref], ["Name", s.name], ["Email", s.email], ["Phone", s.phone]];
  if (s.services.length) rows.push(["Services", s.services.map((k) => SERVICE_NAMES[k] ?? k).join(", ")]);
  for (const [k, v] of Object.entries(s.answers)) rows.push([k, Array.isArray(v) ? v.join(", ") : v]);
  rows.push(["Marketing opt-in", s.marketingConsent ? "Yes" : "No"]);
  const table = rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#555;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join("");
  return {
    subject: `${label}: ${s.name || s.email} (${s.ref})`,
    html: layout(`<p><strong>${esc(label)}</strong> from the website.</p><table style="font-size:14px;border-collapse:collapse">${table}</table><p><a href="${SITE_URL}/admin" style="color:#49563E">Open the admin</a></p>`),
  };
}

async function send(to: string, subject: string, html: string, replyTo?: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Email provider returned ${res.status}`);
}

/** Sends the owner notification and one client acknowledgment. Returns true when both were accepted. */
export async function sendSubmissionEmails(s: Submission): Promise<boolean> {
  if (!emailConfigured()) return false;
  const business = process.env.BUSINESS_EMAIL || BRAND.email;
  try {
    const owner = ownerNotification(s);
    const ack = acknowledgment(s);
    await Promise.all([send(business, owner.subject, owner.html, s.email), send(s.email, ack.subject, ack.html, business)]);
    return true;
  } catch (error) {
    console.error("Submission email failed", s.ref, error instanceof Error ? error.message : error);
    return false;
  }
}
