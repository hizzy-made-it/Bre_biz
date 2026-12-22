import type { Metadata } from "next";
import Link from "next/link";
import { DECOR_CUSTOM } from "@/lib/wr/content";

export const metadata: Metadata = { title: { absolute: "Rental Inventory | Wander & Revel Event Services" }, description: "Décor rentals from Wander & Revel Event Services, plus custom sourcing for your celebration.", alternates: { canonical: "/rentals" } };

/** Rental listings appear here once the owner adds actual inventory photos (spec §11). */
export default function Rentals() {
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Rental Inventory</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>Beauty in the Little Details.</p>
      </div></section>
      <section className="s-section"><div className="s-wrap">
        <div className="s-panel s-center">
          <h2>Our Collection Is Growing</h2>
          <p className="s-lead" style={{ marginTop: 12 }}>{DECOR_CUSTOM}</p>
          <p className="s-lead" style={{ marginTop: 12 }}>Tell us the items, quantities and event details you have in mind. Requests are not reservations; we&rsquo;ll confirm availability with you.</p>
          <div className="s-actions"><Link className="s-btn" href="/contact?service=decor">Request Items or Custom Sourcing</Link><Link className="s-btn ghost" href="/services/decor-styling-rentals">Décor, Styling &amp; Event Rentals</Link></div>
        </div>
      </div></section>
    </>
  );
}
