import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/wr/Gallery";
import { DECOR_INSPIRATION_STYLES } from "@/lib/wr/content";
import { inspirationPhotos } from "@/lib/wr/photos";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Inspiration Gallery | Wander & Revel Event Services" }, description: "Celebration and décor inspiration, clearly labeled and separate from our portfolio.", alternates: { canonical: "/gallery/inspiration" } };

export default function Inspiration() {
  const photos = inspirationPhotos();
  return (
    <>
      <section className="s-section"><div className="s-wrap s-center">
        <h1>Inspired to Celebrate</h1>
        <p className="s-lead" style={{ marginTop: 12 }}>Ideas to spark your vision. These images are inspiration only. They aren&rsquo;t our rental inventory or our completed work; see our <Link className="s-link" href="/gallery">portfolio</Link> for celebrations we&rsquo;ve been part of.</p>
        <ul className="s-soon-services" aria-label="Inspiration styles">{DECOR_INSPIRATION_STYLES.map((s) => <li key={s}>{s}</li>)}</ul>
      </div></section>
      <section className="s-section"><div className="s-wrap">
        {photos.length ? <Gallery photos={photos} filters={[]} /> : <p className="s-note s-center">Our inspiration collection is being curated. In the meantime, share your own ideas, including Pinterest boards, with your <Link className="s-link" href="/contact?service=decor">inquiry</Link>.</p>}
      </div></section>
    </>
  );
}
