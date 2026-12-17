import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServicePage } from "@/components/wr/ServicePage";
import { Compass } from "@/components/wr/Compass";
import { ContactForm, NewsletterForm } from "@/components/wr/SimpleForms";
import { DECOR_CUSTOM, DECOR_INSPIRATION_STYLES, MARKETS_STORY, OFFICIANT_JOURNEY, servicePath, serviceBySlug } from "@/lib/wr/content";
import { serviceWithCopy } from "@/lib/wr/cms";
import { readState, todayInMinnesota } from "@/lib/wr/state";
import { EventList } from "@/components/wr/EventList";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const base = serviceBySlug((await params).slug);
  if (!base) return {};
  const s = serviceWithCopy(readState(), base);
  return { title: { absolute: s.seoTitle }, description: s.description, alternates: { canonical: servicePath(s) }, openGraph: { title: s.seoTitle, description: s.description, url: servicePath(s), images: [{ url: s.heroImage }] } };
}

export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const base = serviceBySlug((await params).slug);
  if (!base) notFound();
  const state = readState();
  const service = serviceWithCopy(state, base);

  if (service.slug === "mobile-bartending") {
    return <ServicePage service={service} introTop={<Compass />} />;
  }
  if (service.slug === "private-corporate-events") {
    const cards: [string, string, string][] = [
      ["Event Planning & Coordination", "/services/wedding-event-coordination", "Planning support from the first idea to event day."],
      ["Mobile Bartending", "/services/mobile-bartending", "The Compass Collections, dry-hire bartending tailored to your guests."],
      ["Décor & Event Rentals", "/services/decor-styling-rentals", "Rentals, sourcing and styling for every detail."],
      ["Event Support", "/contact?service=private-corporate", "On-site help, guest experience and more. Tell us what you need."],
    ];
    return <ServicePage service={service} extrasNode={
      <div className="s-grid four" style={{ marginTop: 24 }}>{cards.map(([t, href, d]) => <Link key={t} href={href} className="s-card"><div className="s-card-body"><h3>{t}</h3><p>{d}</p><span className="s-card-more" aria-hidden="true">Learn more →</span></div></Link>)}</div>
    } />;
  }
  if (service.slug === "wedding-officiant") {
    return <ServicePage service={service} afterRows={
      <section className="s-section" aria-labelledby="journey"><div className="s-wrap"><h2 id="journey">Your Ceremony Journey</h2><ol className="s-steps">{OFFICIANT_JOURNEY.map((s) => <li key={s}>{s}</li>)}</ol></div></section>
    } />;
  }
  if (service.slug === "decor-styling-rentals") {
    return <ServicePage service={service} afterRows={
      <section className="s-section"><div className="s-wrap"><div className="s-actions" style={{ marginTop: 0 }}><Link className="s-btn" href="/rentals">Explore Available Rentals</Link><Link className="s-btn ghost" href="/gallery/inspiration">Browse Inspiration</Link></div>
        <p className="s-muted" style={{ marginTop: 16 }}>Inspiration styles: {DECOR_INSPIRATION_STYLES.join(" · ")}</p></div></section>
    } extrasNode={<p style={{ marginTop: 12 }}>{DECOR_CUSTOM}</p>} />;
  }
  if (service.slug === "markets-community-events") {
    const today = todayInMinnesota();
    const upcoming = (state?.calendar ?? []).filter((e) => e.published && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    return <ServicePage service={service} extrasNode={<p style={{ marginTop: 12 }}>{MARKETS_STORY}</p>} afterRows={
      <>
        <section className="s-section" aria-labelledby="upcoming"><div className="s-wrap"><div className="s-panel s-center">
          <h2 id="upcoming">Upcoming Markets &amp; Events</h2>
          {upcoming.length ? <div style={{ marginTop: 20, textAlign: "left" }}><EventList events={upcoming} /></div> : <>
            <p className="s-subtitle" style={{ marginTop: 12 }}>Something Wonderful Is in the Works</p>
            <p className="s-lead" style={{ marginTop: 8 }}>We only announce confirmed dates. Stay in the Loop and you&rsquo;ll hear first.</p>
          </>}
          <div style={{ marginTop: 20 }}><NewsletterForm label="Stay in the Loop" /></div>
        </div></div></section>
        <section className="s-section" aria-labelledby="connect"><div className="s-wrap">
          <h2 id="connect" className="s-heading">Let&rsquo;s Connect</h2>
          <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", alignItems: "start" }}>
            <div className="s-panel"><h3>Become a Vendor</h3><p style={{ margin: "8px 0 20px" }}>Join our vendor interest list to hear about upcoming applications. Applications are separate and acceptance isn&rsquo;t automatic.</p><ContactForm kind="vendor" submitLabel="Join the Interest List" /></div>
            <div className="s-panel"><h3>Collaborate With Us</h3><p style={{ margin: "8px 0 20px" }}>Collaborations, venue partnerships and community partnerships start here.</p><ContactForm kind="partnership" submitLabel="Let's Connect & Collaborate" /></div>
          </div>
        </div></section>
      </>
    } />;
  }
  return <ServicePage service={service} />;
}
