import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/wr/Gallery";
import { GALLERY_FILTERS, portfolioPhotos } from "@/lib/wr/photos";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Gallery & Portfolio | Wander & Revel Event Services" }, description: "Real celebrations from Wander & Revel Event Services: weddings, markets, décor and more.", alternates: { canonical: "/gallery" } };

export default function GalleryPage() {
  const photos = portfolioPhotos();
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Moments Worth Remembering</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>Real celebrations we&rsquo;ve been part of.</p>
        <p style={{ marginTop: 12 }}><Link className="s-link" href="/gallery/inspiration">Looking for ideas? Browse our inspiration gallery.</Link></p>
      </div></section>
      <section className="s-section"><div className="s-wrap">
        {photos.length ? <Gallery photos={photos} filters={GALLERY_FILTERS} /> : <p className="s-note s-center">New albums are on their way. Check back soon.</p>}
      </div></section>
      <section className="s-section"><div className="s-wrap"><div className="s-panel-olive"><h2>Your Story Could Be Next</h2><div className="s-actions"><Link className="s-btn light" href="/contact">Let&rsquo;s Start Planning</Link></div></div></div></section>
    </>
  );
}
