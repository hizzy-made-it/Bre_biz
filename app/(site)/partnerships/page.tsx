import type { Metadata } from "next";
import { ContactForm } from "@/components/wr/SimpleForms";

export const metadata: Metadata = { title: { absolute: "Venue & Vendor Partnerships | Wander & Revel Event Services" }, description: "Venues, wineries, breweries, photographers, florists, caterers, DJs, makers and other professionals: let's connect and collaborate.", alternates: { canonical: "/partnerships" } };

const SECTIONS: [string, string, string][] = [
  ["Venue Partnerships", "Beautiful Spaces. Meaningful Experiences.", "Venues, wineries and breweries that love hosting celebrations as much as we love planning them."],
  ["Industry Professionals", "Creating Together", "Photographers, florists, caterers, DJs, rental companies and other professionals who share our care for the details."],
  ["Small Business Collaborations", "Growing Together", "Makers and small businesses we can support, showcase and grow alongside."],
];

/** Partner directory listings are added only after manual approval; empty categories are hidden (spec §13). */
export default function Partnerships() {
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Good Things Happen Together</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>Venue &amp; Vendor Partnerships</p>
      </div></section>
      <section className="s-section"><div className="s-wrap">
        {SECTIONS.map(([label, title, body]) => (
          <article key={label} className="s-row no-image"><div><h2 className="s-label">{label}</h2><p className="s-subtitle">{title}</p><p>{body}</p></div></article>
        ))}
      </div></section>
      <section className="s-section"><div className="s-wrap">
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
          <div className="s-panel"><h2>Relationships Over Competition</h2><p style={{ marginTop: 12 }}>We believe in supporting one another. When businesses collaborate, clients get a better experience and our community grows stronger.</p></div>
          <div className="s-panel"><h2>Our Growing Network</h2><p style={{ marginTop: 12 }}>We&rsquo;re building a network of trusted professionals. Approved partners will be featured here.</p></div>
        </div>
      </div></section>
      <section className="s-section" aria-labelledby="partner-form"><div className="s-wrap">
        <div className="s-panel" style={{ background: "#fff", border: "1px solid var(--linen)" }}>
          <h2 id="partner-form">Let&rsquo;s Connect &amp; Collaborate</h2>
          <p style={{ margin: "8px 0 24px" }}>Tell us about your business and how you&rsquo;d like to work together.</p>
          <ContactForm kind="partnership" submitLabel="Let's Connect & Collaborate" />
        </div>
      </div></section>
    </>
  );
}
