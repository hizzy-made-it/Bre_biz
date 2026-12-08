import type { Metadata } from "next";
import { ContactForm } from "@/components/wr/SimpleForms";
import { PARTNER_SECTIONS, type PartnerSection } from "@/lib/wr/cms-types";
import { readState } from "@/lib/wr/state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Venue & Vendor Partnerships | Wander & Revel Event Services" }, description: "Venues, wineries, breweries, photographers, florists, caterers, DJs, makers and other professionals: let's connect and collaborate.", alternates: { canonical: "/partnerships" } };

const INTRO: Record<PartnerSection, [string, string]> = {
  "Venue Partnerships": ["Beautiful Spaces. Meaningful Experiences.", "Venues, wineries and breweries that love hosting celebrations as much as we love planning them."],
  "Industry Professionals": ["Creating Together", "Photographers, florists, caterers, DJs, rental companies and other professionals who share our care for the details."],
  "Small Business Collaborations": ["Growing Together", "Makers and small businesses we can support, showcase and grow alongside."],
};

/** Manually approved listings only; sections without approved partners show no directory (spec §13). */
export default function Partnerships() {
  const partners = (readState()?.partners ?? []).filter((p) => p.approved);
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Good Things Happen Together</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>Venue &amp; Vendor Partnerships</p>
      </div></section>
      <section className="s-section"><div className="s-wrap">
        {PARTNER_SECTIONS.map((section) => {
          const list = partners.filter((p) => p.section === section);
          const [title, body] = INTRO[section];
          return (
            <article key={section} className="s-row no-image"><div>
              <h2 className="s-label">{section}</h2><p className="s-subtitle">{title}</p><p>{body}</p>
              {list.length > 0 && <div className="s-grid three" style={{ marginTop: 20 }}>{list.map((p) => (
                <div key={p.id} className="s-card">
                  {p.logo && <img src={p.logo} alt={`${p.name} logo`} loading="lazy" width={600} height={450} style={{ objectFit: "contain", background: "#fff", padding: 16 }} />}
                  <div className="s-card-body">
                    <h3>{p.name}</h3>
                    <p>{[p.category, p.location].filter(Boolean).join(" · ")}</p>
                    {p.description && <p>{p.description}</p>}
                    <p style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                      {p.website && <a className="s-link" href={p.website} target="_blank" rel="noopener noreferrer">Website</a>}
                      {p.social && <a className="s-link" href={p.social} target="_blank" rel="noopener noreferrer">Social</a>}
                    </p>
                  </div>
                </div>
              ))}</div>}
            </div></article>
          );
        })}
      </div></section>
      <section className="s-section"><div className="s-wrap">
        <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
          <div className="s-panel"><h2>Relationships Over Competition</h2><p style={{ marginTop: 12 }}>We believe in supporting one another. When businesses collaborate, clients get a better experience and our community grows stronger.</p></div>
          <div className="s-panel"><h2>Our Growing Network</h2><p style={{ marginTop: 12 }}>{partners.length ? "Every business listed here has been personally approved by Wander & Revel." : "We're building a network of trusted professionals. Approved partners will be featured here."}</p></div>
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
