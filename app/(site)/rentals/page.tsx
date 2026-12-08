import type { Metadata } from "next";
import Link from "next/link";
import { DECOR_CUSTOM } from "@/lib/wr/content";
import { RentalCatalog } from "@/components/wr/RentalCatalog";
import { readState } from "@/lib/wr/state";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Rental Inventory | Wander & Revel Event Services" }, description: "Décor rentals from Wander & Revel Event Services, plus custom sourcing for your celebration.", alternates: { canonical: "/rentals" } };

/** Actual rental inventory only (spec §11). Inspiration imagery lives at /gallery/inspiration. */
export default function Rentals() {
  const items = (readState()?.rentals ?? []).filter((i) => i.published);
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Rental Inventory</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>Beauty in the Little Details.</p>
        {items.length > 0 && <p className="s-lead" style={{ marginTop: 12 }}>Browse pieces from our growing collection and add them to your wishlist to check availability.</p>}
      </div></section>
      {items.length > 0 && <section className="s-section"><div className="s-wrap"><RentalCatalog items={items} /></div></section>}
      <section className="s-section"><div className="s-wrap">
        <div className="s-panel s-center">
          <h2>{items.length ? "Have Something in Mind?" : "Our Collection Is Growing"}</h2>
          <p className="s-lead" style={{ marginTop: 12 }}>{DECOR_CUSTOM}</p>
          <div className="s-actions"><Link className="s-btn" href="/contact?service=decor">Request Custom Sourcing</Link><Link className="s-btn ghost" href="/services/decor-styling-rentals">Décor, Styling &amp; Event Rentals</Link></div>
        </div>
      </div></section>
    </>
  );
}
