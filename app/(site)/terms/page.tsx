import type { Metadata } from "next";
import { BRAND } from "@/lib/wr/content";

export const metadata: Metadata = { title: { absolute: "Website Terms | Wander & Revel Event Services" }, alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <section className="s-section"><div className="s-wrap s-stack" style={{ maxWidth: 820 }}>
      <h1>Website Terms</h1>
      <p>These terms cover your use of the {BRAND.name} website.</p>
      <h2>Inquiries are not bookings</h2>
      <p>Submitting a form does not reserve a date, confirm a booking or create an agreement. Services are confirmed only through a signed agreement and any initial payment it requires. Pricing, inclusions, cancellation and rescheduling terms are set out in each personalized proposal and agreement.</p>
      <h2>Website content</h2>
      <p>Service descriptions on this site are general information and may change. Photos labeled as inspiration are for ideas only and do not represent our inventory or completed work. Site content, including our logo, belongs to {BRAND.name} or is used with permission.</p>
      <h2>Contact</h2>
      <p>Questions about these terms? Email <a className="s-link" href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.</p>
      <p className="s-muted">Last updated: December 2026</p>
    </div></section>
  );
}
