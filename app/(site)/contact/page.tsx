import type { Metadata } from "next";
import { InquiryForm } from "@/components/wr/InquiryForm";
import { BRAND, SERVICES } from "@/lib/wr/content";

export const metadata: Metadata = { title: { absolute: "Contact & Inquiry | Wander & Revel Event Services" }, description: "Tell us about your celebration. Inquiries are welcome from Minnesota & Beyond.", alternates: { canonical: "/contact" } };

const COLLECTIONS = ["The North Collection", "The East Collection", "The South Collection", "The West Collection"];

export default async function Contact({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const service = typeof q.service === "string" && SERVICES.some((s) => s.key === q.service) ? [q.service] : [];
  const collection = typeof q.collection === "string" && COLLECTIONS.includes(q.collection) ? q.collection : "";
  const items = typeof q.items === "string" && service[0] === "decor" ? q.items.slice(0, 2000) : "";
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Every Story Begins Somewhere</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>We&rsquo;d love to hear yours.</p>
        <p style={{ marginTop: 16 }}>
          <a className="s-link" href={`mailto:${BRAND.email}`}>{BRAND.email}</a> · <a className="s-link" href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram {BRAND.instagram}</a> · {BRAND.location}
        </p>
      </div></section>
      <section className="s-section"><div className="s-wrap" style={{ maxWidth: 920 }}>
        <InquiryForm initialServices={service} initialTier={collection} initialItems={items} />
      </div></section>
    </>
  );
}
