"use client";
import { useRef, useState } from "react";
import { COLLAB_TYPES, PARTNER_CATEGORIES } from "@/lib/wr/content";
import { submitForm } from "./InquiryForm";

type FieldDef = { key: string; label: string; type?: "text" | "email" | "tel" | "url" | "textarea" | "select"; options?: string[]; required?: boolean; full?: boolean; auto?: string; showIf?: (v: Record<string, string>) => boolean };

const PARTNERSHIP: FieldDef[] = [
  { key: "name", label: "Your name", required: true, auto: "name" },
  { key: "businessName", label: "Business name", required: true, auto: "organization" },
  { key: "email", label: "Email", type: "email", required: true, auto: "email" },
  { key: "phone", label: "Phone", type: "tel", auto: "tel" },
  { key: "category", label: "Business category", type: "select", options: PARTNER_CATEGORIES },
  { key: "collabType", label: "Type of collaboration", type: "select", options: COLLAB_TYPES },
  { key: "website", label: "Website", type: "url" },
  { key: "social", label: "Social media" },
  { key: "description", label: "Tell us about your idea", type: "textarea", full: true, showIf: (v) => Boolean(v.collabType) },
];
const VENDOR: FieldDef[] = [
  { key: "name", label: "Your name", required: true, auto: "name" },
  { key: "businessName", label: "Business name", required: true, auto: "organization" },
  { key: "email", label: "Email", type: "email", required: true, auto: "email" },
  { key: "product", label: "Products or category" },
  { key: "website", label: "Website", type: "url" },
  { key: "location", label: "Location", auto: "address-level2" },
];

const APPLICATION: FieldDef[] = [
  { key: "name", label: "Your name", required: true, auto: "name" },
  { key: "businessName", label: "Business name", required: true, auto: "organization" },
  { key: "email", label: "Email", type: "email", required: true, auto: "email" },
  { key: "phone", label: "Phone", type: "tel", auto: "tel" },
  { key: "product", label: "What you sell", required: true },
  { key: "location", label: "Where you're based", auto: "address-level2" },
  { key: "website", label: "Website", type: "url" },
  { key: "social", label: "Instagram or other social link" },
  { key: "boothNeeds", label: "Booth needs (power, table, space)", type: "textarea", full: true },
  { key: "notes", label: "Anything else we should know?", type: "textarea", full: true },
];

/** Vendor application for one published event with applications open. */
export function ApplicationForm({ eventId, hasTerms }: { eventId: string; hasTerms: boolean }) {
  return <ContactForm kind="application" submitLabel="Submit My Application" eventId={eventId} hasTerms={hasTerms} />;
}

/** Partnership inquiry, vendor interest list and event application forms. */
export function ContactForm({ kind, submitLabel, eventId, hasTerms }: { kind: "partnership" | "vendor" | "application"; submitLabel: string; eventId?: string; hasTerms?: boolean }) {
  const fields = kind === "partnership" ? PARTNERSHIP : kind === "vendor" ? VENDOR : APPLICATION;
  const [terms, setTerms] = useState(false);
  const [v, setV] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  const alertRef = useRef<HTMLDivElement>(null);
  const id = (k: string) => `${kind}-${k}`;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const missing = fields.find((f) => f.required && !v[f.key]?.trim());
    const fail = (msg: string, focus?: string) => { setError(msg); requestAnimationFrame(() => (focus ? document.getElementById(id(focus)) : alertRef.current)?.focus()); };
    if (missing) return fail(`Please enter your ${missing.label.toLowerCase()}.`, missing.key);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email ?? "")) return fail("Please enter a valid email address.", "email");
    if (v.website && !/^https?:\/\/\S+$/i.test(v.website)) return fail("Please enter the full website link, starting with https://", "website");
    if (kind === "application" && !terms) return fail(hasTerms ? "Please confirm you've read this event's terms." : "Please confirm you understand an application doesn't guarantee a space.", "terms");
    if (!consent) return fail("Please confirm the acknowledgment so we can reply to you.", "consent");
    setBusy(true); setError("");
    const data: Record<string, unknown> = { kind, inquiryConsent: true, marketingConsent: kind === "partnership" ? marketing : false };
    for (const f of fields) if (!f.showIf || f.showIf(v)) data[f.key] = v[f.key] ?? "";
    data.website_hp = v.website_hp ?? "";
    if (kind === "application") { data.eventId = eventId; data.agreeTerms = terms; }
    const result = await submitForm(data);
    setBusy(false);
    if (result.ok) { setDone(result.ref); requestAnimationFrame(() => alertRef.current?.focus()); }
    else fail(result.error);
  }

  if (done) return (
    <div ref={alertRef} tabIndex={-1} className="s-note" role="status">
      <strong>{kind === "vendor" ? "You're on the list!" : "Thank you!"}</strong>{" "}
      {kind === "vendor"
        ? "We'll share relevant upcoming applications as they open. Joining the interest list doesn't guarantee a vendor space."
        : kind === "application" ? "Your application has been received. We'll review it and be in touch; submitting doesn't guarantee a space."
        : "We've received your partnership inquiry and look forward to connecting."}{" "}
      <span className="s-muted">Reference {done}</span>
    </div>
  );

  return (
    <form className="s-form" onSubmit={onSubmit} noValidate>
      <div ref={alertRef} tabIndex={-1} aria-live="assertive">{error && <div className="s-alert" role="alert">{error}</div>}</div>
      <div className="s-hp" aria-hidden="true"><label>Leave blank<input tabIndex={-1} autoComplete="off" value={v.website_hp ?? ""} onChange={(e) => setV({ ...v, website_hp: e.target.value })} /></label></div>
      <div className="s-fields">
        {fields.filter((f) => !f.showIf || f.showIf(v)).map((f) => (
          <div key={f.key} className={f.full ? "s-field full" : "s-field"}>
            <label htmlFor={id(f.key)}>{f.label}{f.required && <span aria-hidden="true"> *</span>}</label>
            {f.type === "textarea" ? <textarea id={id(f.key)} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
              : f.type === "select" ? <select id={id(f.key)} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}><option value="">Choose one</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
              : <input id={id(f.key)} type={f.type ?? "text"} autoComplete={f.auto} required={f.required} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />}
          </div>
        ))}
      </div>
      {kind === "application" && <label className="s-check">
        <input id={id("terms")} type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
        <span>{hasTerms ? "I've read this event's terms, fees and requirements." : "I understand an application doesn't guarantee a vendor space."} *</span>
      </label>}
      <label className="s-check">
        <input id={id("consent")} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{kind !== "partnership"
          ? <>I&rsquo;d like to receive relevant updates about vendor opportunities and agree to be contacted as described in the <a className="s-link" href="/privacy" target="_blank">privacy notice</a>. Joining doesn&rsquo;t guarantee a vendor space. *</>
          : <>I agree to be contacted about this inquiry as described in the <a className="s-link" href="/privacy" target="_blank">privacy notice</a>. *</>}</span>
      </label>
      {kind === "partnership" && <label className="s-check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /><span>Optional: send me occasional Wander &amp; Revel updates.</span></label>}
      <div className="s-sticky-cta"><button className="s-btn" type="submit" disabled={busy}>{busy ? "Sending…" : submitLabel}</button></div>
    </form>
  );
}

/** Email list signup with explicit, unchecked opt-in. */
export function NewsletterForm({ label = "Keep Me in the Loop" }: { label?: string }) {
  const [email, setEmail] = useState("");
  const [optIn, setOptIn] = useState(false);
  const [hp, setHp] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMsg({ ok: false, text: "Please enter a valid email address." });
    if (!optIn) return setMsg({ ok: false, text: "Please check the box to confirm you'd like our emails." });
    setBusy(true);
    const r = await submitForm({ kind: "newsletter", email, optIn: true, website_hp: hp });
    setBusy(false);
    setMsg(r.ok ? { ok: true, text: "You're in! Welcome to the Wander & Revel community." } : { ok: false, text: r.error });
  }
  if (msg?.ok) return <p className="s-note" role="status">{msg.text}</p>;
  return (
    <form className="s-form" onSubmit={onSubmit} noValidate style={{ maxWidth: 560, margin: "0 auto", textAlign: "left" }}>
      <div className="s-hp" aria-hidden="true"><label>Leave blank<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
      <div className="s-field"><label htmlFor="nl-email">Email</label><input id="nl-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <label className="s-check"><input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} /><span>Yes, send me Wander &amp; Revel updates. I can unsubscribe anytime. See our <a className="s-link" href="/privacy" target="_blank">privacy notice</a>.</span></label>
      {msg && !msg.ok && <div className="s-alert" role="alert">{msg.text}</div>}
      <button className="s-btn" type="submit" disabled={busy}>{busy ? "Signing up…" : label}</button>
    </form>
  );
}
