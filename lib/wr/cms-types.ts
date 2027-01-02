/** Owner-editable website content added in spec phase 2 (client-safe types). */
export const RENTAL_CATEGORIES = ["Tablescapes", "Ceremony décor", "Signage & displays", "Lighting & candles", "Linens", "Furniture", "Vintage pieces", "Other"] as const;
export type RentalItem = {
  id: string; name: string; sku: string; category: string; description: string; material: string; color: string;
  dimensions: string; quantity: number; image: string; published: boolean;
};

export type CalendarEvent = {
  id: string; title: string; date: string; startTime: string; endTime: string; venue: string; city: string;
  description: string; image: string; published: boolean;
  /** When true, the event page shows a vendor application form linked to this event and its terms. */
  applicationsOpen: boolean; applicationTerms: string;
};

export const PARTNER_SECTIONS = ["Venue Partnerships", "Industry Professionals", "Small Business Collaborations"] as const;
export type PartnerSection = (typeof PARTNER_SECTIONS)[number];
export type Partner = {
  id: string; name: string; section: PartnerSection; category: string; location: string; description: string;
  website: string; social: string; logo: string; approved: boolean;
};

export type EditableFaq = { q: string; a: string };
export type EditableRow = { label: string; title: string; body: string; items: string[]; image: string };
/** Editable parts of a service page. Names and URLs stay fixed (spec §1). */
export type ServiceCopy = {
  tagline: string; intro: string; heroImage: string; rowsTitle: string; rows: EditableRow[];
  extras: string[]; scope: string[]; faqs: EditableFaq[]; ctaTitle: string;
};
export type HomeCopy = { heroImage: string; intro: string; founderTitle: string; founderBody: string; finalTitle: string; finalBody: string };
export type SiteCopy = {
  services: Partial<Record<string, ServiceCopy>>;
  generalFaq: { category: string; items: EditableFaq[] }[] | null;
  home: HomeCopy | null;
};
export const EMPTY_COPY: SiteCopy = { services: {}, generalFaq: null, home: null };
