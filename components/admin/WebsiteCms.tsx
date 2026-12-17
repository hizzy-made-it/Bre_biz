"use client";
import { useState } from "react";
import { Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import type { DemoState } from "@/lib/demo-types";
import { GENERAL_FAQ, HOME, SERVICES } from "@/lib/wr/content";
import { PARTNER_SECTIONS, RENTAL_CATEGORIES, type CalendarEvent, type EditableFaq, type HomeCopy, type Partner, type RentalItem, type ServiceCopy } from "@/lib/wr/cms-types";
import { ImageField } from "./ImageField";
import { dateLabel } from "./format";

type Mutate = (action: string, payload: unknown) => Promise<DemoState>;
type Props = { state: DemoState; mutate: Mutate; busy: boolean; onNotice: (t: string) => void };

/** Shared save/error handling for the CMS editors. */
function useSaver(mutate: Mutate, onNotice: (t: string) => void) {
  const [error, setError] = useState("");
  const run = async (action: string, payload: unknown, done: string) => {
    setError("");
    try { await mutate(action, payload); onNotice(done); return true; }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save"); return false; }
  };
  return { error, run };
}

const Field = ({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) => <label className={full ? "field full-width" : "field"}>{label}{children}</label>;
const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

/** One-item-per-line textarea that keeps the raw text while typing and only normalizes what it reports upward. */
function ListArea({ label, value, onChange, rows = 6 }: { label: string; value: string[]; onChange: (items: string[]) => void; rows?: number }) {
  const [raw, setRaw] = useState(() => value.join("\n"));
  return <Field label={label} full><textarea rows={rows} value={raw} onChange={(e) => { setRaw(e.target.value); onChange(lines(e.target.value)); }} /></Field>;
}

// ---------------------------------------------------------------------------
// Rentals
// ---------------------------------------------------------------------------
const NEW_RENTAL: RentalItem = { id: "", name: "", sku: "", category: RENTAL_CATEGORIES[0], description: "", material: "", color: "", dimensions: "", quantity: 1, image: "", published: false };

export function RentalsEditor({ state, mutate, busy, onNotice }: Props) {
  const [draft, setDraft] = useState<RentalItem | null>(null);
  const { error, run } = useSaver(mutate, onNotice);
  const set = <K extends keyof RentalItem>(k: K, v: RentalItem[K]) => draft && setDraft({ ...draft, [k]: v });
  return <section>
    <div className="admin-section-head"><div><h2>Rental inventory</h2><p className="muted">Only items you actually own, with real photos. Published items appear on /rentals with a wishlist; nothing is reserved automatically.</p></div>
      <button className="button primary" onClick={() => setDraft({ ...NEW_RENTAL })}><Plus size={15} aria-hidden="true" /> Add item</button></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {draft && <div className="panel">
      <h3>{draft.id ? "Edit item" : "New item"}</h3>
      <div className="form-grid">
        <Field label="Item name *"><input value={draft.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="Item # / SKU"><input value={draft.sku} onChange={(e) => set("sku", e.target.value)} /></Field>
        <Field label="Category"><select value={draft.category} onChange={(e) => set("category", e.target.value)}>{RENTAL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Quantity owned"><input type="number" min={0} value={draft.quantity} onChange={(e) => set("quantity", Math.max(0, Math.floor(Number(e.target.value) || 0)))} /></Field>
        <Field label="Material"><input value={draft.material} onChange={(e) => set("material", e.target.value)} /></Field>
        <Field label="Color"><input value={draft.color} onChange={(e) => set("color", e.target.value)} /></Field>
        <Field label="Dimensions"><input value={draft.dimensions} onChange={(e) => set("dimensions", e.target.value)} /></Field>
        <Field label="Description" full><textarea value={draft.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <div className="full-width"><ImageField label="Photo of the actual item" value={draft.image} onChange={(p) => set("image", p)} allowEmpty /></div>
        <label className="field"><span><input type="checkbox" checked={draft.published} onChange={(e) => set("published", e.target.checked)} /> Show on website</span></label>
      </div>
      <div className="form-actions"><button className="button secondary" onClick={() => setDraft(null)}>Cancel</button>
        <button className="button primary" disabled={busy || !draft.name.trim()} onClick={async () => { if (await run("saveRental", draft, "Rental saved")) setDraft(null); }}><Save size={15} aria-hidden="true" /> Save item</button></div>
    </div>}
    {state.rentals.length === 0 ? <p className="muted">No rental items yet.</p> : <div className="content-list">{state.rentals.map((r) => (
      <div key={r.id} className="content-row">
        {r.image ? <img src={r.image} alt="" /> : null}
        <div><span className="status-pill">{r.published ? "published" : "hidden"}</span><h3>{r.name}</h3><p>{[r.category, r.sku, `${r.quantity} owned`].filter(Boolean).join(" · ")}</p></div>
        <button className="button secondary" onClick={() => setDraft({ ...r })}>Edit</button>
        <button className="button danger" disabled={busy} onClick={() => { if (confirm(`Delete ${r.name}?`)) void run("deleteRental", { id: r.id }, "Rental deleted"); }} aria-label={`Delete ${r.name}`}><Trash2 size={14} aria-hidden="true" /></button>
      </div>))}</div>}
  </section>;
}

// ---------------------------------------------------------------------------
// Events calendar
// ---------------------------------------------------------------------------
const NEW_EVENT: CalendarEvent = { id: "", title: "", date: "", startTime: "", endTime: "", venue: "", city: "", description: "", image: "", published: false, applicationsOpen: false, applicationTerms: "" };

export function CalendarEditor({ state, mutate, busy, onNotice }: Props) {
  const [draft, setDraft] = useState<CalendarEvent | null>(null);
  const { error, run } = useSaver(mutate, onNotice);
  const set = <K extends keyof CalendarEvent>(k: K, v: CalendarEvent[K]) => draft && setDraft({ ...draft, [k]: v });
  const events = [...state.calendar].sort((a, b) => a.date.localeCompare(b.date));
  const applications = (id: string) => state.submissions.filter((s) => s.kind === "application" && s.answers.eventId === id).length;
  return <section>
    <div className="admin-section-head"><div><h2>Upcoming events</h2><p className="muted">Publish only confirmed dates. Turn on applications to show a vendor application form on the event page; applications arrive in Website submissions.</p></div>
      <button className="button primary" onClick={() => setDraft({ ...NEW_EVENT })}><Plus size={15} aria-hidden="true" /> Add event</button></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {draft && <div className="panel">
      <h3>{draft.id ? "Edit event" : "New event"}</h3>
      <div className="form-grid">
        <Field label="Event name *" full><input value={draft.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Date *"><input type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} /></Field>
        <Field label="Venue"><input value={draft.venue} onChange={(e) => set("venue", e.target.value)} /></Field>
        <Field label="Start time"><input type="time" value={draft.startTime} onChange={(e) => set("startTime", e.target.value)} /></Field>
        <Field label="End time"><input type="time" value={draft.endTime} onChange={(e) => set("endTime", e.target.value)} /></Field>
        <Field label="City"><input value={draft.city} onChange={(e) => set("city", e.target.value)} /></Field>
        <Field label="Description" full><textarea rows={5} value={draft.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <div className="full-width"><ImageField label="Event photo" value={draft.image} onChange={(p) => set("image", p)} allowEmpty /></div>
        <label className="field"><span><input type="checkbox" checked={draft.published} onChange={(e) => set("published", e.target.checked)} /> Date confirmed — show on website</span></label>
        <label className="field"><span><input type="checkbox" checked={draft.applicationsOpen} onChange={(e) => set("applicationsOpen", e.target.checked)} /> Accept vendor applications</span></label>
        {draft.applicationsOpen && <Field label="Event terms, booth fees, requirements and cancellation policy (shown to applicants)" full><textarea rows={6} value={draft.applicationTerms} onChange={(e) => set("applicationTerms", e.target.value)} /></Field>}
      </div>
      <div className="form-actions"><button className="button secondary" onClick={() => setDraft(null)}>Cancel</button>
        <button className="button primary" disabled={busy || !draft.title.trim() || !draft.date} onClick={async () => { if (await run("saveCalendarEvent", draft, "Event saved")) setDraft(null); }}><Save size={15} aria-hidden="true" /> Save event</button></div>
    </div>}
    {events.length === 0 ? <p className="muted">No events yet. The website shows “Something Wonderful Is in the Works” with an email signup.</p> : <div className="content-list">{events.map((e) => (
      <div key={e.id} className="content-row">
        <div><span className="status-pill">{e.published ? "published" : "draft"}</span>{e.applicationsOpen && <span className="status-pill confirmed" style={{ marginLeft: 6 }}>applications open · {applications(e.id)}</span>}<h3>{e.title}</h3><p>{dateLabel(e.date)}{e.venue ? ` · ${e.venue}` : ""}</p></div>
        {e.published && <a className="button secondary" href={`/events/${e.id}`} target="_blank" rel="noopener">View</a>}
        <button className="button secondary" onClick={() => setDraft({ ...e })}>Edit</button>
        <button className="button danger" disabled={busy} onClick={() => { if (confirm(`Delete ${e.title}?`)) void run("deleteCalendarEvent", { id: e.id }, "Event deleted"); }} aria-label={`Delete ${e.title}`}><Trash2 size={14} aria-hidden="true" /></button>
      </div>))}</div>}
  </section>;
}

// ---------------------------------------------------------------------------
// Partner directory
// ---------------------------------------------------------------------------
const NEW_PARTNER: Partner = { id: "", name: "", section: PARTNER_SECTIONS[0], category: "", location: "", description: "", website: "", social: "", logo: "", approved: false };

export function PartnersEditor({ state, mutate, busy, onNotice }: Props) {
  const [draft, setDraft] = useState<Partner | null>(null);
  const { error, run } = useSaver(mutate, onNotice);
  const set = <K extends keyof Partner>(k: K, v: Partner[K]) => draft && setDraft({ ...draft, [k]: v });
  return <section>
    <div className="admin-section-head"><div><h2>Partner directory</h2><p className="muted">List only partners who have agreed to be featured. Approved partners appear on /partnerships; empty sections stay hidden.</p></div>
      <button className="button primary" onClick={() => setDraft({ ...NEW_PARTNER })}><Plus size={15} aria-hidden="true" /> Add partner</button></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {draft && <div className="panel">
      <h3>{draft.id ? "Edit partner" : "New partner"}</h3>
      <div className="form-grid">
        <Field label="Business name *"><input value={draft.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="Directory section"><select value={draft.section} onChange={(e) => set("section", e.target.value as Partner["section"])}>{PARTNER_SECTIONS.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Category (e.g. Winery, Photographer)"><input value={draft.category} onChange={(e) => set("category", e.target.value)} /></Field>
        <Field label="Location"><input value={draft.location} onChange={(e) => set("location", e.target.value)} /></Field>
        <Field label="Website (https://…)"><input value={draft.website} onChange={(e) => set("website", e.target.value)} /></Field>
        <Field label="Social link (https://…)"><input value={draft.social} onChange={(e) => set("social", e.target.value)} /></Field>
        <Field label="Description" full><textarea value={draft.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <div className="full-width"><ImageField label="Logo or authorized photo" value={draft.logo} onChange={(p) => set("logo", p)} allowEmpty /></div>
        <label className="field"><span><input type="checkbox" checked={draft.approved} onChange={(e) => set("approved", e.target.checked)} /> Approved — partner agreed to be listed</span></label>
      </div>
      <div className="form-actions"><button className="button secondary" onClick={() => setDraft(null)}>Cancel</button>
        <button className="button primary" disabled={busy || !draft.name.trim()} onClick={async () => { if (await run("savePartner", draft, "Partner saved")) setDraft(null); }}><Save size={15} aria-hidden="true" /> Save partner</button></div>
    </div>}
    {state.partners.length === 0 ? <p className="muted">No partners yet.</p> : <div className="content-list">{state.partners.map((p) => (
      <div key={p.id} className="content-row">
        {p.logo ? <img src={p.logo} alt="" style={{ objectFit: "contain" }} /> : null}
        <div><span className="status-pill">{p.approved ? "approved" : "not listed"}</span><h3>{p.name}</h3><p>{[p.section, p.category, p.location].filter(Boolean).join(" · ")}</p></div>
        <button className="button secondary" onClick={() => setDraft({ ...p })}>Edit</button>
        <button className="button danger" disabled={busy} onClick={() => { if (confirm(`Delete ${p.name}?`)) void run("deletePartner", { id: p.id }, "Partner deleted"); }} aria-label={`Delete ${p.name}`}><Trash2 size={14} aria-hidden="true" /></button>
      </div>))}</div>}
  </section>;
}

// ---------------------------------------------------------------------------
// Page copy: service pages, home and the general FAQ
// ---------------------------------------------------------------------------
function FaqFields({ items, onChange }: { items: EditableFaq[]; onChange: (items: EditableFaq[]) => void }) {
  return <div className="full-width">
    {items.map((f, i) => <div key={i} className="panel" style={{ padding: 14, marginBottom: 10 }}>
      <Field label={`Question ${i + 1}`}><input value={f.q} onChange={(e) => onChange(items.map((x, j) => j === i ? { ...x, q: e.target.value } : x))} /></Field>
      <Field label="Answer"><textarea value={f.a} onChange={(e) => onChange(items.map((x, j) => j === i ? { ...x, a: e.target.value } : x))} /></Field>
      <button type="button" className="text-link" onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 size={13} aria-hidden="true" /> Remove question</button>
    </div>)}
    <button type="button" className="button secondary" onClick={() => onChange([...items, { q: "", a: "" }])}><Plus size={14} aria-hidden="true" /> Add question</button>
  </div>;
}

function serviceDefaults(slug: string): ServiceCopy {
  const s = SERVICES.find((x) => x.slug === slug)!;
  return { tagline: s.tagline, intro: s.intro, heroImage: s.heroImage, rowsTitle: s.rowsTitle, rows: s.rows.map((r) => ({ label: r.label, title: r.title, body: r.body, items: r.items ?? [], image: r.image ?? "" })), extras: s.extras, scope: s.scope, faqs: s.faqs, ctaTitle: s.ctaTitle };
}

function ServiceCopyEditor({ slug, state, mutate, busy, onNotice }: Props & { slug: string }) {
  const saved = state.siteCopy.services[slug];
  const [c, setC] = useState<ServiceCopy>(() => structuredClone(saved ?? serviceDefaults(slug)));
  const { error, run } = useSaver(mutate, onNotice);
  const set = <K extends keyof ServiceCopy>(k: K, v: ServiceCopy[K]) => setC({ ...c, [k]: v });
  const setRow = (i: number, patch: Partial<ServiceCopy["rows"][number]>) => set("rows", c.rows.map((r, j) => j === i ? { ...r, ...patch } : r));
  return <div className="panel">
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-grid">
      <Field label="Tagline"><input value={c.tagline} onChange={(e) => set("tagline", e.target.value)} /></Field>
      <Field label="Sections heading"><input value={c.rowsTitle} onChange={(e) => set("rowsTitle", e.target.value)} /></Field>
      <Field label="Introduction" full><textarea value={c.intro} onChange={(e) => set("intro", e.target.value)} /></Field>
      <div className="full-width"><ImageField label="Main photo" value={c.heroImage} onChange={(p) => set("heroImage", p)} /></div>
      {c.rows.map((r, i) => <div key={i} className="full-width panel" style={{ padding: 16 }}>
        <h3 style={{ fontSize: 20 }}>Section {i + 1}</h3>
        <div className="form-grid">
          <Field label="Label (shown in capitals)"><input value={r.label} onChange={(e) => setRow(i, { label: e.target.value })} /></Field>
          <Field label="Title"><input value={r.title} onChange={(e) => setRow(i, { title: e.target.value })} /></Field>
          <Field label="Text" full><textarea value={r.body} onChange={(e) => setRow(i, { body: e.target.value })} /></Field>
          <ListArea label="Inclusions (one per line)" value={r.items} onChange={(items) => setRow(i, { items })} />
          <div className="full-width"><ImageField label="Section photo" value={r.image} onChange={(p) => setRow(i, { image: p })} allowEmpty /></div>
        </div>
      </div>)}
      {c.extras.length > 0 || slug === "mobile-bartending" || slug === "wedding-event-coordination" || slug === "wedding-officiant"
        ? <ListArea label="Thoughtful extras (one per line)" value={c.extras} onChange={(v) => set("extras", v)} /> : null}
      <ListArea label="Scope notes (one paragraph per line)" rows={4} value={c.scope} onChange={(v) => set("scope", v)} />
      <Field label="Closing headline" full><input value={c.ctaTitle} onChange={(e) => set("ctaTitle", e.target.value)} /></Field>
      <h3 className="full-width" style={{ fontSize: 20 }}>FAQs</h3>
      <FaqFields items={c.faqs} onChange={(faqs) => set("faqs", faqs)} />
    </div>
    <div className="form-actions">
      {saved && <button className="button secondary" disabled={busy} onClick={async () => { if (confirm("Restore the approved original wording for this page?") && await run("resetServiceCopy", { slug }, "Original wording restored")) setC(serviceDefaults(slug)); }}><RotateCcw size={14} aria-hidden="true" /> Restore original</button>}
      <a className="button secondary" href={`/services/${slug}`} target="_blank" rel="noopener">View page</a>
      <button className="button primary" disabled={busy} onClick={() => void run("saveServiceCopy", { slug, copy: c }, "Service page updated")}><Save size={15} aria-hidden="true" /> Save page</button>
    </div>
  </div>;
}

function HomeCopyEditor({ state, mutate, busy, onNotice }: Props) {
  const defaults: HomeCopy = { heroImage: "/images/wr/beach-ceremony-guests.webp", intro: HOME.intro, founderTitle: HOME.founderTitle, founderBody: HOME.founderBody, finalTitle: HOME.finalTitle, finalBody: HOME.finalBody };
  const [c, setC] = useState<HomeCopy>(state.siteCopy.home ?? defaults);
  const { error, run } = useSaver(mutate, onNotice);
  const set = (k: keyof HomeCopy, v: string) => setC({ ...c, [k]: v });
  return <div className="panel">
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-grid">
      <div className="full-width"><ImageField label="Main photo" value={c.heroImage} onChange={(p) => set("heroImage", p)} /></div>
      <Field label="Introduction under the tagline" full><textarea value={c.intro} onChange={(e) => set("intro", e.target.value)} /></Field>
      <Field label="Founder headline"><input value={c.founderTitle} onChange={(e) => set("founderTitle", e.target.value)} /></Field>
      <Field label="Founder introduction" full><textarea rows={5} value={c.founderBody} onChange={(e) => set("founderBody", e.target.value)} /></Field>
      <Field label="Closing headline"><input value={c.finalTitle} onChange={(e) => set("finalTitle", e.target.value)} /></Field>
      <Field label="Closing text"><input value={c.finalBody} onChange={(e) => set("finalBody", e.target.value)} /></Field>
    </div>
    <div className="form-actions">
      {state.siteCopy.home && <button className="button secondary" disabled={busy} onClick={async () => { if (confirm("Restore the approved original homepage wording?") && await run("resetHomeCopy", {}, "Original wording restored")) setC(defaults); }}><RotateCcw size={14} aria-hidden="true" /> Restore original</button>}
      <button className="button primary" disabled={busy} onClick={() => void run("saveHomeCopy", c, "Homepage updated")}><Save size={15} aria-hidden="true" /> Save homepage</button>
    </div>
  </div>;
}

function FaqCopyEditor({ state, mutate, busy, onNotice }: Props) {
  const [groups, setGroups] = useState(() => structuredClone(state.siteCopy.generalFaq ?? GENERAL_FAQ));
  const { error, run } = useSaver(mutate, onNotice);
  return <div className="panel">
    {error && <p className="form-error" role="alert">{error}</p>}
    {groups.map((g, i) => <div key={i} style={{ marginBottom: 24 }}>
      <Field label="Category name"><input value={g.category} onChange={(e) => setGroups(groups.map((x, j) => j === i ? { ...x, category: e.target.value } : x))} /></Field>
      <div className="form-grid" style={{ marginTop: 10 }}><FaqFields items={g.items} onChange={(items) => setGroups(groups.map((x, j) => j === i ? { ...x, items } : x))} /></div>
    </div>)}
    <div className="form-actions">
      {state.siteCopy.generalFaq && <button className="button secondary" disabled={busy} onClick={async () => { if (confirm("Restore the original FAQ page?") && await run("resetFaqCopy", {}, "Original FAQs restored")) setGroups(structuredClone(GENERAL_FAQ)); }}><RotateCcw size={14} aria-hidden="true" /> Restore original</button>}
      <a className="button secondary" href="/faq" target="_blank" rel="noopener">View page</a>
      <button className="button primary" disabled={busy} onClick={() => void run("saveFaqCopy", { groups }, "FAQ page updated")}><Save size={15} aria-hidden="true" /> Save FAQs</button>
    </div>
  </div>;
}

export function PageCopyEditor(props: Props) {
  const [page, setPage] = useState("home");
  return <section>
    <div className="admin-section-head"><div><h2>Page wording</h2><p className="muted">Edit the homepage, each service page and the FAQ page. Service names and web addresses stay fixed. “Restore original” brings back the approved wording.</p></div></div>
    <div className="filter-tabs">
      {[["home", "Homepage"], ...SERVICES.map((s) => [s.slug, s.name]), ["faq", "General FAQ"]].map(([k, label]) => <button key={k} className={page === k ? "active" : ""} aria-pressed={page === k} onClick={() => setPage(k)}>{label}</button>)}
    </div>
    {page === "home" ? <HomeCopyEditor key="home" {...props} /> : page === "faq" ? <FaqCopyEditor key="faq" {...props} /> : <ServiceCopyEditor key={page} slug={page} {...props} />}
  </section>;
}
