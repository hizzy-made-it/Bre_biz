"use client";
import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BUDGETS, COMPASS_COLLECTIONS, EVENT_TYPES, GUEST_RANGES, SERVICES } from "@/lib/wr/content";

type Value = string | string[] | boolean;
type Values = Record<string, Value>;

export async function submitForm(data: Record<string, unknown>, files: File[] = []): Promise<{ ok: true; ref: string } | { ok: false; error: string }> {
  const body = new FormData();
  body.set("data", JSON.stringify(data));
  for (const file of files) body.append("files", file);
  try {
    const res = await fetch("/api/submit", { method: "POST", body });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.ok) return { ok: false, error: json.error || "Something went wrong. Please try again." };
    return { ok: true, ref: json.ref };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
  }
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const COLLECTIONS = [...COMPASS_COLLECTIONS, "Help me choose"];
const BAR_PREFS = ["Beer, wine & seltzers", "Mixed drinks", "Signature cocktails", "Mocktails", "Coffee & tea", "Hydration station", "Specialty beverage stations", "Champagne toast"];
const COORD_LEVELS = ["Day-of Coordination", "Partial Event Planning", "Full-Service Event Planning", "Not sure yet"];
const COORD_EXTRAS = ["Rehearsal coordination", "Décor setup & styling", "Additional staff", "Venue walkthrough", "Wedding weekend support"];
const PC_NEEDS = ["Event concept", "Venue or vendor sourcing", "Coordination", "Guest experience", "Décor", "Beverage service", "On-site support"];
const OFF_TYPES = ["Simple wedding ceremony", "Personalized wedding ceremony", "Intimate wedding or elopement", "Vow renewal", "Not sure yet"];
const OFF_STYLES = ["Traditional", "Modern", "Nonreligious", "Spiritual", "Mixed", "Not sure yet"];
const OFF_EXTRAS = ["Writing our own vows", "Custom script", "Unity ceremony", "Family participation", "Rehearsal", "Vow assistance"];
const DECOR_NEEDS = ["Rentals", "Custom sourcing", "Curated collections", "Styling", "Setup & teardown", "Items to purchase"];
const MK_TYPES = ["Craft fair or market", "Collaboration", "Girls' night", "Community event", "Vendor coordination", "Market management", "Participating as a vendor", "Sponsorship"];

export function InquiryForm({ initialServices = [], initialTier = "", initialItems = "" }: { initialServices?: string[]; initialTier?: string; initialItems?: string }) {
  const router = useRouter();
  const [v, setV] = useState<Values>({
    services: initialServices,
    preferredContact: "email",
    dateStatus: "confirmed",
    ...(initialTier ? { "bartending.tier": initialTier } : {}),
    ...(initialItems ? { "decor.items": initialItems, "decor.needs": ["Rentals"], "decor.mode": "rent" } : {}),
  });
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const s = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : "");
  const arr = (k: string) => (Array.isArray(v[k]) ? (v[k] as string[]) : []);
  const set = (k: string, value: Value) => { setV((prev) => ({ ...prev, [k]: value })); if (errors[k]) setErrors((e) => ({ ...e, [k]: "" })); };
  const toggle = (k: string, item: string) => set(k, arr(k).includes(item) ? arr(k).filter((x) => x !== item) : [...arr(k), item]);
  const services = arr("services");
  const has = (key: string) => services.includes(key);

  const text = (k: string, label: string, opts: { type?: string; required?: boolean; full?: boolean; hint?: string; auto?: string } = {}) => (
    <div className={opts.full ? "s-field full" : "s-field"}>
      <label htmlFor={`f-${k}`}>{label}{opts.required && <span aria-hidden="true"> *</span>}</label>
      <input id={`f-${k}`} name={k} type={opts.type ?? "text"} value={s(k)} onChange={(e) => set(k, e.target.value)} required={opts.required}
        autoComplete={opts.auto} aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? `e-${k}` : opts.hint ? `h-${k}` : undefined} />
      {opts.hint && <small id={`h-${k}`}>{opts.hint}</small>}
      {errors[k] && <span className="s-error-text" id={`e-${k}`}>{errors[k]}</span>}
    </div>
  );
  const area = (k: string, label: string, hint?: string) => (
    <div className="s-field full">
      <label htmlFor={`f-${k}`}>{label}</label>
      <textarea id={`f-${k}`} name={k} value={s(k)} onChange={(e) => set(k, e.target.value)} aria-describedby={hint ? `h-${k}` : undefined} />
      {hint && <small id={`h-${k}`}>{hint}</small>}
    </div>
  );
  const select = (k: string, label: string, options: string[], opts: { required?: boolean; full?: boolean } = {}) => (
    <div className={opts.full ? "s-field full" : "s-field"}>
      <label htmlFor={`f-${k}`}>{label}{opts.required && <span aria-hidden="true"> *</span>}</label>
      <select id={`f-${k}`} name={k} value={s(k)} onChange={(e) => set(k, e.target.value)} required={opts.required} aria-invalid={errors[k] ? true : undefined} aria-describedby={errors[k] ? `e-${k}` : undefined}>
        <option value="">Choose one</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {errors[k] && <span className="s-error-text" id={`e-${k}`}>{errors[k]}</span>}
    </div>
  );
  const radios = (k: string, label: string, options: [string, string][]) => (
    <div className="s-field full" role="radiogroup" aria-labelledby={`q-${k}`}>
      <span className="s-q" id={`q-${k}`}>{label}</span>
      <div className="s-choices">{options.map(([value, text]) => (
        <label key={value} className="s-choice"><input type="radio" name={k} value={value} checked={s(k) === value} onChange={() => set(k, value)} />{text}</label>
      ))}</div>
    </div>
  );
  const checks = (k: string, label: string, options: string[]) => (
    <div className="s-field full">
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="s-q" style={{ fontSize: 16, fontWeight: 600, padding: 0, marginBottom: 6 }}>{label}</legend>
        <div className="s-choices">{options.map((o) => (
          <label key={o} className="s-choice"><input type="checkbox" checked={arr(k).includes(o)} onChange={() => toggle(k, o)} />{o}</label>
        ))}</div>
      </fieldset>
    </div>
  );
  // Month + year selects (not <input type="month">, which Firefox and Safari show as a plain text box).
  const monthPicker = () => {
    const [year = "", month = ""] = s("month").split("-");
    const [pickY, pickM] = [s("_monthY") || year, s("_monthM") || month];
    const choose = (y: string, m: string) => { setV((prev) => ({ ...prev, _monthY: y, _monthM: m, month: y && m ? `${y}-${m}` : "" })); if (errors.month) setErrors((x) => ({ ...x, month: "" })); };
    const thisYear = new Date().getFullYear();
    return (
      <div className="s-field" role="group" aria-labelledby="q-month">
        <span className="s-q" id="q-month">Preferred month</span>
        <div style={{ display: "flex", gap: 10 }}>
          <select id="f-month" aria-label="Month" aria-invalid={errors.month ? true : undefined} aria-describedby={errors.month ? "e-month" : undefined} value={pickM} onChange={(e) => choose(pickY, e.target.value)}>
            <option value="">Month</option>
            {MONTHS.map((name, i) => <option key={name} value={String(i + 1).padStart(2, "0")}>{name}</option>)}
          </select>
          <select aria-label="Year" value={pickY} onChange={(e) => choose(e.target.value, pickM)}>
            <option value="">Year</option>
            {Array.from({ length: 6 }, (_, n) => n).map((n) => <option key={n} value={String(thisYear + n)}>{thisYear + n}</option>)}
          </select>
        </div>
        {errors.month && <span className="s-error-text" id="e-month">{errors.month}</span>}
      </div>
    );
  };
  const section = (title: string, children: ReactNode) => <fieldset><legend>{title}</legend><div className="s-fields">{children}</div></fieldset>;

  function validate() {
    const e: Record<string, string> = {};
    if (!s("name").trim()) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s("email").trim())) e.email = "Please enter a valid email address.";
    if (!s("eventType")) e.eventType = "Please choose your event type.";
    if (!services.length) e.services = "Please choose at least one service, or \"I'm not sure yet\".";
    if (s("dateStatus") === "flexible" && (s("_monthY") || s("_monthM")) && !s("month")) e.month = "Please choose both a month and a year.";
    if (s("pinterest") && !/^https?:\/\/\S+$/i.test(s("pinterest"))) e.pinterest = "Please paste the full link, starting with https://";
    if (v.inquiryConsent !== true) e.inquiryConsent = "Please confirm so we can reply to you.";
    const tooBig = files.find((f) => f.size > 8 * 1024 * 1024);
    if (files.length > 3) e.files = "Please upload up to 3 files.";
    else if (tooBig) e.files = `${tooBig.name} is larger than 8 MB.`;
    setErrors(e);
    return e;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setFormError("");
    const e = validate();
    const first = Object.keys(e)[0];
    if (first) {
      setFormError("Please check the highlighted fields.");
      requestAnimationFrame(() => (document.getElementById(`f-${first}`) ?? errorRef.current)?.focus());
      return;
    }
    setBusy(true);
    // Only answers for selected services are sent; the server drops any others too.
    const data: Record<string, unknown> = { kind: "inquiry" };
    for (const [k, value] of Object.entries(v)) {
      const prefix = k.includes(".") ? k.split(".")[0] : "";
      if (prefix && !services.includes(prefix)) continue;
      if (k.startsWith("_")) continue; // UI-only state
      data[k] = value;
    }
    if (s("dateStatus") !== "confirmed") delete data.date;
    if (s("dateStatus") !== "flexible") delete data.month;
    const result = await submitForm(data, files);
    if (result.ok) { router.push(`/contact/thanks?ref=${encodeURIComponent(result.ref)}`); return; }
    setBusy(false);
    setFormError(result.error);
    requestAnimationFrame(() => errorRef.current?.focus());
  }

  return (
    <form className="s-form" onSubmit={onSubmit} noValidate aria-describedby="form-req">
      <p id="form-req" className="s-muted">Fields marked * are required.</p>
      <div ref={errorRef} tabIndex={-1} aria-live="assertive">{formError && <div className="s-alert" role="alert">{formError}</div>}</div>
      <div className="s-hp" aria-hidden="true"><label>Leave blank<input tabIndex={-1} autoComplete="off" value={s("website_hp")} onChange={(e) => set("website_hp", e.target.value)} /></label></div>

      {section("1. Let's Get to Know You", <>
        {text("name", "Your name", { required: true, auto: "name" })}
        {text("partnerName", "Partner's name (optional)")}
        {text("email", "Email", { type: "email", required: true, auto: "email" })}
        {text("phone", "Phone", { type: "tel", auto: "tel" })}
        {radios("preferredContact", "Preferred contact method", [["email", "Email"], ["phone", "Phone"], ["text", "Text"]])}
      </>)}

      {section("2. Your Celebration", <>
        {select("eventType", "Event type", EVENT_TYPES, { required: true })}
        {select("guests", "Guest count", GUEST_RANGES)}
        {radios("dateStatus", "Event date", [["confirmed", "Date confirmed"], ["flexible", "Flexible"], ["undecided", "Undecided"]])}
        {s("dateStatus") === "confirmed" && text("date", "Date", { type: "date" })}
        {s("dateStatus") === "flexible" && monthPicker()}
        {radios("venueStatus", "Venue", [["booked", "Booked"], ["in-mind", "In mind"], ["looking", "Still looking"], ["private-property", "Private property"]])}
        {(s("venueStatus") === "booked" || s("venueStatus") === "in-mind") && text("venueName", "Venue name", { full: true })}
        {text("city", "City", { auto: "address-level2" })}
        {text("region", "State", { auto: "address-level1", hint: "Events outside Minnesota are welcome." })}
        {text("startTime", "Estimated start time", { type: "time" })}
        {text("endTime", "Estimated end time", { type: "time" })}
      </>)}

      <fieldset>
        <legend>3. How Can We Help?</legend>
        <div className="s-fields">
          <div className="s-field full">
            <fieldset style={{ border: 0, padding: 0, margin: 0 }} aria-describedby={errors.services ? "e-services" : undefined}>
              <legend className="s-q" style={{ fontSize: 16, fontWeight: 600, padding: 0, marginBottom: 6 }}>Choose any that apply <span aria-hidden="true">*</span></legend>
              <div className="s-choices">
                {SERVICES.map((svc) => <label key={svc.key} className="s-choice"><input id={svc.key === SERVICES[0].key ? "f-services" : undefined} type="checkbox" checked={has(svc.key)} onChange={() => toggle("services", svc.key)} />{svc.name}</label>)}
                <label className="s-choice"><input type="checkbox" checked={has("unsure")} onChange={() => toggle("services", "unsure")} />I&rsquo;m not sure yet</label>
              </div>
            </fieldset>
            {errors.services && <span className="s-error-text" id="e-services">{errors.services}</span>}
          </div>
        </div>
      </fieldset>

      {has("bartending") && section("Mobile Bartending", <>
        {select("bartending.tier", "Compass Collection", COLLECTIONS)}
        {text("bartending.hours", "Service hours", { hint: "For example, 5 hours" })}
        {checks("bartending.prefs", "Beverage preferences", BAR_PREFS)}
        {radios("bartending.station", "Will the venue or you provide a bar station?", [["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"]])}
        <p className="s-note s-field full">Our bartending is dry-hire: the client or venue provides all alcohol and a suitable bar station.</p>
      </>)}

      {has("coordination") && section("Wedding & Event Coordination", <>
        {select("coordination.level", "Level of support", COORD_LEVELS)}
        {text("coordination.stage", "Where are you in planning?")}
        {area("coordination.vendors", "Vendors already booked")}
        {checks("coordination.extras", "Extras you're interested in", COORD_EXTRAS)}
      </>)}

      {has("private-corporate") && section("Private & Corporate Events", <>
        {text("private-corporate.occasion", "Occasion")}
        {text("private-corporate.company", "Company name (if corporate)", { auto: "organization" })}
        {checks("private-corporate.needs", "What would you like help with?", PC_NEEDS)}
      </>)}

      {has("officiant") && section("Wedding Officiant Services", <>
        {select("officiant.type", "Ceremony type", OFF_TYPES)}
        {select("officiant.style", "Ceremony style", OFF_STYLES)}
        {checks("officiant.extras", "Ceremony details", OFF_EXTRAS)}
        {area("officiant.story", "Tell us your love story (optional)")}
      </>)}

      {has("decor") && section("Décor, Styling & Event Rentals", <>
        {checks("decor.needs", "What do you need?", DECOR_NEEDS)}
        {radios("decor.mode", "Rent, purchase or both?", [["rent", "Rent"], ["purchase", "Purchase"], ["both", "Both"], ["unsure", "Not sure"]])}
        {text("decor.colors", "Colors or theme")}
        {select("decor.budget", "Décor budget", BUDGETS)}
        {area("decor.items", "Specific items or wishlist")}
      </>)}

      {has("markets") && section("Markets & Community Events", <>
        {checks("markets.types", "What are you interested in?", MK_TYPES)}
        {text("markets.vendors", "Estimated number of vendors")}
        {area("markets.idea", "Tell us about your event idea")}
      </>)}

      {section("4. Let's Talk About Your Vision", <>
        {select("budget", "Service budget (optional)", BUDGETS)}
        <p className="s-field full s-muted" style={{ fontSize: 14 }}>Budget ranges help us suggest options; they aren&rsquo;t service prices.</p>
        {area("vision", "Tell us what you're dreaming of")}
        {text("pinterest", "Pinterest board link", { type: "url", full: true })}
        <div className="s-field full">
          <label htmlFor="f-files">Inspiration photos or documents (optional)</label>
          <input id="f-files" type="file" multiple accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); setErrors((x) => ({ ...x, files: "" })); }} aria-describedby="h-files" aria-invalid={errors.files ? true : undefined} />
          <small id="h-files">Up to 3 JPG, PNG or PDF files, 8 MB each.</small>
          {errors.files && <span className="s-error-text">{errors.files}</span>}
        </div>
        {text("referral", "How did you hear about us?", { full: true })}
        {area("notes", "Anything else we should know?")}
      </>)}

      <div className="s-stack">
        <label className="s-check">
          <input id="f-inquiryConsent" type="checkbox" checked={v.inquiryConsent === true} onChange={(e) => set("inquiryConsent", e.target.checked)} aria-invalid={errors.inquiryConsent ? true : undefined} aria-describedby={errors.inquiryConsent ? "e-inquiryConsent" : undefined} />
          <span>I understand that an inquiry does not reserve a date or confirm a booking, and I agree to be contacted about my inquiry as described in the <a className="s-link" href="/privacy" target="_blank">privacy notice</a>. <span aria-hidden="true">*</span></span>
        </label>
        {errors.inquiryConsent && <span className="s-error-text" id="e-inquiryConsent">{errors.inquiryConsent}</span>}
        <label className="s-check">
          <input type="checkbox" checked={v.marketingConsent === true} onChange={(e) => set("marketingConsent", e.target.checked)} />
          <span>Optional: send me occasional emails about inspiration and upcoming events. You can unsubscribe anytime.</span>
        </label>
      </div>
      <div className="s-sticky-cta"><button className="s-btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Let's Bring Your Story to Life"}</button></div>
    </form>
  );
}
