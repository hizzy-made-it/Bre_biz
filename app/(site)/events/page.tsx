import type { Metadata } from "next";
import Link from "next/link";
import { NewsletterForm } from "@/components/wr/SimpleForms";
import { EventList } from "@/components/wr/EventList";
import { readState, todayInMinnesota } from "@/lib/wr/state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Upcoming Events | Wander & Revel Event Services" }, description: "Upcoming craft fairs, artisan markets and community events from Wander & Revel Event Services.", alternates: { canonical: "/events" } };

/** Only confirmed (published) dates appear. Empty state invites signups (spec §12). */
export default function Events() {
  const today = todayInMinnesota();
  const events = (readState()?.calendar ?? []).filter((e) => e.published && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Good Things Happen Together</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>Markets, collaborations and community gatherings.</p>
      </div></section>
      <section className="s-section"><div className="s-wrap">
        {events.length ? <EventList events={events} /> : (
          <div className="s-panel s-center">
            <h2>Something Wonderful Is in the Works</h2>
            <p className="s-lead" style={{ marginTop: 12 }}>We&rsquo;ll share upcoming markets and events here as soon as dates are confirmed. Stay in the Loop to hear first.</p>
          </div>
        )}
      </div></section>
      <section className="s-section"><div className="s-wrap">
        <div className="s-panel s-center">
          <h2>Stay in the Loop</h2>
          <div style={{ marginTop: 20 }}><NewsletterForm label="Stay in the Loop" /></div>
        </div>
        <p className="s-center" style={{ marginTop: 24 }}>Are you a maker or small business? <Link className="s-link" href="/services/markets-community-events#connect">Join our vendor interest list</Link>.</p>
      </div></section>
    </>
  );
}
