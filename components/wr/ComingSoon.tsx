"use client";
import { useEffect, useRef, useState } from "react";
import { BRAND, SERVICES } from "@/lib/wr/content";
import { InquiryForm } from "./InquiryForm";
import { ContactForm, NewsletterForm } from "./SimpleForms";
import { BuildCredit } from "@/components/site/BuildCredit";

type Panel = "inquiry" | "partnership" | null;

/** Public Coming Soon page (spec §17), shown while MAINTENANCE_MODE is on. Forms are fully working. */
export default function ComingSoon() {
  const [panel, setPanel] = useState<Panel>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (panel && !d.open) d.showModal();
    if (!panel && d.open) d.close();
  }, [panel]);
  return (
    <main id="main">
      <div className="s-soon-hero"><img src="/images/wr/beach-ceremony-guests.webp" alt="Guests gathered for a celebration by the water" width={1600} height={1000} fetchPriority="high" /></div>
      <div className="s-wrap" style={{ paddingBottom: 48 }}>
        <div className="s-soon-card">
          <img className="s-soon-logo" src="/images/wander-revel-logo.png" alt="Wander & Revel Event Services" width={1536} height={1024} />
          <p className="s-eyebrow">Something Beautiful Is in the Works</p>
          <h1 className="s-hero-title" style={{ marginTop: 12 }}>{BRAND.tagline}</h1>
          <p className="s-tagline" style={{ marginTop: 6 }}>{BRAND.supporting}</p>
          <p className="s-lead" style={{ margin: "20px auto 0" }}>We&rsquo;re thoughtfully creating an online space that reflects everything we love about bringing people together, celebrating life&rsquo;s meaningful moments and creating unforgettable experiences. Our full website is coming soon, but we&rsquo;d love to be part of your next celebration in the meantime.</p>
          <h2 style={{ marginTop: 32, fontSize: 24 }}>{BRAND.servicesHeading}</h2>
          <ul className="s-soon-services">{SERVICES.map((s) => <li key={s.slug}>{s.name}</li>)}</ul>
          <div className="s-soon-actions">
            <button type="button" className="s-btn" onClick={() => setPanel("inquiry")}>Let&rsquo;s Start Planning</button>
            <button type="button" className="s-btn ghost" onClick={() => setPanel("partnership")}>Let&rsquo;s Connect &amp; Collaborate</button>
          </div>
          <div style={{ marginTop: 40 }}>
            <h2 style={{ fontSize: 24 }}>Be Part of Our Story</h2>
            <div style={{ marginTop: 16 }}><NewsletterForm /></div>
          </div>
          <p style={{ marginTop: 32 }}>
            <a className="s-link" href={`mailto:${BRAND.email}`}>{BRAND.email}</a> · <a className="s-link" href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram {BRAND.instagram}</a>
          </p>
          <p style={{ marginTop: 6 }}>{BRAND.location}</p>
        </div>
        <p className="s-center s-muted" style={{ marginTop: 20, fontSize: 14 }}>© {new Date().getFullYear()} {BRAND.name} · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a><br /><BuildCredit /></p>
      </div>
      <dialog ref={dialog} className="s-modal" aria-labelledby="soon-dialog-title" onClose={() => setPanel(null)}>
        <div className="s-modal-head">
          <h2 id="soon-dialog-title" style={{ fontSize: 22 }}>{panel === "partnership" ? "Let's Connect & Collaborate" : "Let's Start Planning"}</h2>
          <button type="button" aria-label="Close" onClick={() => setPanel(null)}>×</button>
        </div>
        <div className="s-modal-body">
          {panel === "inquiry" && <InquiryForm />}
          {panel === "partnership" && <ContactForm kind="partnership" submitLabel="Let's Connect & Collaborate" />}
        </div>
      </dialog>
    </main>
  );
}
