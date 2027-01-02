import "server-only";
import { randomUUID } from "node:crypto";
import type { DemoState } from "../demo-types";
import { isRecord, validImage, ValidationError } from "../site-store";
import { GENERAL_FAQ, HOME, SERVICES, type Faq, type Service } from "./content";
import { PARTNER_SECTIONS, type CalendarEvent, type EditableRow, type HomeCopy, type Partner, type RentalItem, type ServiceCopy } from "./cms-types";

export const CMS_ACTIONS = [
  "saveRental", "deleteRental", "saveCalendarEvent", "deleteCalendarEvent", "savePartner", "deletePartner",
  "saveServiceCopy", "resetServiceCopy", "saveFaqCopy", "resetFaqCopy", "saveHomeCopy", "resetHomeCopy",
] as const;

const DEFAULT_HOME_HERO = "/images/wr/beach-ceremony-guests.webp";

function text(value: unknown, label: string, max: number, required = false): string {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw new ValidationError(`${label} must be text`);
  const v = value.trim();
  if (required && !v) throw new ValidationError(`${label} is required`);
  if (v.length > max) throw new ValidationError(`${label} is too long (${max} characters max)`);
  if (/<\s*\/?\s*[a-z][^>]*>/i.test(v)) throw new ValidationError(`${label} cannot contain HTML`);
  return v;
}
function list(value: unknown, label: string, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value) || value.length > maxItems) throw new ValidationError(`${label} must be a list of at most ${maxItems} items`);
  return value.map((v) => text(v, label, maxLen)).filter(Boolean);
}
function link(value: unknown, label: string): string {
  const v = text(value, label, 500);
  if (v && !/^https:\/\/[^\s"<>]+$/i.test(v)) throw new ValidationError(`${label} must be a full https:// link`);
  return v;
}
function id(value: unknown): string {
  if (value === undefined || value === null || value === "") return randomUUID();
  if (typeof value !== "string" || !/^[\w.-]{1,100}$/.test(value)) throw new ValidationError("id is invalid");
  return value;
}
const faqs = (value: unknown, max = 20): Faq[] => {
  if (!Array.isArray(value) || value.length > max) throw new ValidationError(`FAQs must be a list of at most ${max}`);
  return value.map((f) => {
    if (!isRecord(f)) throw new ValidationError("Each FAQ needs a question and answer");
    return { q: text(f.q, "FAQ question", 200, true), a: text(f.a, "FAQ answer", 1500, true) };
  });
};
const upsert = <T extends { id: string }>(items: T[], item: T) => (items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [item, ...items]);
const remove = <T extends { id: string }>(items: T[], payload: Record<string, unknown>) => {
  const target = id(payload.id);
  if (!items.some((i) => i.id === target)) throw new ValidationError("item not found");
  return items.filter((i) => i.id !== target);
};

function rental(p: Record<string, unknown>): RentalItem {
  const quantity = p.quantity;
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 0 || quantity > 10000) throw new ValidationError("Quantity must be a whole number");
  return {
    id: id(p.id), name: text(p.name, "Item name", 120, true), sku: text(p.sku, "SKU", 40), category: text(p.category, "Category", 60, true),
    description: text(p.description, "Description", 1000), material: text(p.material, "Material", 120), color: text(p.color, "Color", 120),
    dimensions: text(p.dimensions, "Dimensions", 120), quantity, image: validImage(p.image, true), published: p.published === true,
  };
}
function calendarEvent(p: Record<string, unknown>): CalendarEvent {
  const date = text(p.date, "Date", 10, true);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ValidationError("Date must be YYYY-MM-DD");
  const time = (v: unknown, label: string) => { const t = text(v, label, 5); if (t && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)) throw new ValidationError(`${label} must be HH:MM`); return t; };
  return {
    id: id(p.id), title: text(p.title, "Event name", 140, true), date, startTime: time(p.startTime, "Start time"), endTime: time(p.endTime, "End time"),
    venue: text(p.venue, "Venue", 160), city: text(p.city, "City", 120), description: text(p.description, "Description", 3000),
    image: validImage(p.image, true), published: p.published === true, applicationsOpen: p.applicationsOpen === true,
    applicationTerms: text(p.applicationTerms, "Application terms", 4000),
  };
}
function partner(p: Record<string, unknown>): Partner {
  const section = p.section;
  if (typeof section !== "string" || !(PARTNER_SECTIONS as readonly string[]).includes(section)) throw new ValidationError("Choose a directory section");
  return {
    id: id(p.id), name: text(p.name, "Business name", 140, true), section: section as Partner["section"], category: text(p.category, "Category", 80),
    location: text(p.location, "Location", 120), description: text(p.description, "Description", 600), website: link(p.website, "Website"),
    social: link(p.social, "Social link"), logo: validImage(p.logo, true), approved: p.approved === true,
  };
}
function serviceCopy(p: Record<string, unknown>, base: Service): ServiceCopy {
  if (!Array.isArray(p.rows) || p.rows.length < 1 || p.rows.length > 8) throw new ValidationError("A service page needs 1 to 8 sections");
  const rows: EditableRow[] = p.rows.map((r) => {
    if (!isRecord(r)) throw new ValidationError("Each section needs a label and title");
    return { label: text(r.label, "Section label", 80, true), title: text(r.title, "Section title", 140, true), body: text(r.body, "Section text", 1500), items: list(r.items ?? [], "Section list", 20, 200), image: validImage(r.image, true) };
  });
  void base;
  return {
    tagline: text(p.tagline, "Tagline", 160, true), intro: text(p.intro, "Introduction", 1500, true), heroImage: validImage(p.heroImage),
    rowsTitle: text(p.rowsTitle, "Section heading", 120, true), rows, extras: list(p.extras ?? [], "Extras", 30, 200),
    scope: list(p.scope ?? [], "Scope notes", 10, 1000), faqs: faqs(p.faqs, 16), ctaTitle: text(p.ctaTitle, "Closing headline", 120, true),
  };
}

/** Applies an owner CMS action. Kept apart from site-store so the public data contract stays unchanged. */
export function updateCmsState(state: DemoState, action: string, payload: unknown): DemoState {
  if (!isRecord(payload)) throw new ValidationError("payload must be an object");
  switch (action) {
    case "saveRental": return { ...state, rentals: upsert(state.rentals, rental(payload)) };
    case "deleteRental": return { ...state, rentals: remove(state.rentals, payload) };
    case "saveCalendarEvent": return { ...state, calendar: upsert(state.calendar, calendarEvent(payload)) };
    case "deleteCalendarEvent": return { ...state, calendar: remove(state.calendar, payload) };
    case "savePartner": return { ...state, partners: upsert(state.partners, partner(payload)) };
    case "deletePartner": return { ...state, partners: remove(state.partners, payload) };
    case "saveServiceCopy": {
      const base = SERVICES.find((s) => s.slug === payload.slug);
      if (!base || !isRecord(payload.copy)) throw new ValidationError("service not found");
      return { ...state, siteCopy: { ...state.siteCopy, services: { ...state.siteCopy.services, [base.slug]: serviceCopy(payload.copy, base) } } };
    }
    case "resetServiceCopy": {
      const services = { ...state.siteCopy.services };
      delete services[String(payload.slug)];
      return { ...state, siteCopy: { ...state.siteCopy, services } };
    }
    case "saveFaqCopy": {
      if (!Array.isArray(payload.groups) || payload.groups.length < 1 || payload.groups.length > 10) throw new ValidationError("FAQ categories are invalid");
      const generalFaq = payload.groups.map((g) => {
        if (!isRecord(g)) throw new ValidationError("Each FAQ category needs a name");
        return { category: text(g.category, "Category name", 60, true), items: faqs(g.items, 30) };
      });
      return { ...state, siteCopy: { ...state.siteCopy, generalFaq } };
    }
    case "resetFaqCopy": return { ...state, siteCopy: { ...state.siteCopy, generalFaq: null } };
    case "saveHomeCopy": {
      const home: HomeCopy = {
        heroImage: validImage(payload.heroImage), intro: text(payload.intro, "Introduction", 600, true),
        founderTitle: text(payload.founderTitle, "Founder headline", 120, true), founderBody: text(payload.founderBody, "Founder introduction", 1200, true),
        finalTitle: text(payload.finalTitle, "Closing headline", 120, true), finalBody: text(payload.finalBody, "Closing text", 300, true),
      };
      return { ...state, siteCopy: { ...state.siteCopy, home } };
    }
    case "resetHomeCopy": return { ...state, siteCopy: { ...state.siteCopy, home: null } };
    default: throw new ValidationError("action is not supported");
  }
}

// ---------------------------------------------------------------------------
// Read side: approved defaults with the owner's saved edits layered on top.
// ---------------------------------------------------------------------------

export function serviceDefaults(s: Service): ServiceCopy {
  return {
    tagline: s.tagline, intro: s.intro, heroImage: s.heroImage, rowsTitle: s.rowsTitle,
    rows: s.rows.map((r) => ({ label: r.label, title: r.title, body: r.body, items: r.items ?? [], image: r.image ?? "" })),
    extras: s.extras, scope: s.scope, faqs: s.faqs, ctaTitle: s.ctaTitle,
  };
}
export function serviceWithCopy(state: DemoState | null, s: Service): Service {
  const copy = state?.siteCopy.services[s.slug];
  if (!copy) return s;
  return { ...s, ...copy, rows: copy.rows.map((r) => ({ ...r, image: r.image || undefined, alt: r.title })) };
}
export const homeDefaults = (): HomeCopy => ({ heroImage: DEFAULT_HOME_HERO, intro: HOME.intro, founderTitle: HOME.founderTitle, founderBody: HOME.founderBody, finalTitle: HOME.finalTitle, finalBody: HOME.finalBody });
export const homeCopy = (state: DemoState | null): HomeCopy => state?.siteCopy.home ?? homeDefaults();
export const generalFaq = (state: DemoState | null) => state?.siteCopy.generalFaq ?? GENERAL_FAQ;
