import type { Metadata } from "next";
import Link from "next/link";
import { ABOUT_STORY, ABOUT_VALUES, BRAND } from "@/lib/wr/content";
import { FOUNDER_PORTRAIT, founderPortraitAvailable } from "@/lib/wr/photos";

export const metadata: Metadata = {
  title: { absolute: "About Us | Wander & Revel Event Services" },
  description: "Meet Breanna, founder and owner of Wander & Revel Event Services: a passion for people and a love for celebrating, in Minnesota & Beyond.",
  alternates: { canonical: "/about" },
};

export default function About() {
  const portrait = founderPortraitAvailable();
  return (
    <>
      <section className="s-section">
        <div className="s-wrap s-center">
          <h1>A Passion for People. A Love for Celebrating.</h1>
          <p className="s-tagline" style={{ marginTop: 10 }}>Behind every celebration is a story worth telling.</p>
        </div>
      </section>
      <section className="s-section" aria-labelledby="meet">
        <div className="s-wrap">
          <div className="s-split portrait" style={{ alignItems: "start" }}>
            {portrait
              ? <img className="s-portrait" src={FOUNDER_PORTRAIT} alt="Breanna, founder and owner of Wander & Revel Event Services" />
              : <div className="s-portrait-placeholder" role="img" aria-label="Founder portrait coming soon">Founder portrait</div>}
            <div>
              <h2 id="meet">Meet Breanna — Founder &amp; Owner</h2>
              <div className="s-stack" style={{ marginTop: 20 }}>{ABOUT_STORY.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}</div>
              <p className="s-tagline" style={{ marginTop: 24 }}>You never know unless you try. — Breanna</p>
            </div>
          </div>
        </div>
      </section>
      <section className="s-section" aria-labelledby="meaning">
        <div className="s-wrap">
          <div className="s-panel">
            <h2 id="meaning">The Meaning Behind Wander &amp; Revel</h2>
            <div className="s-grid three" style={{ marginTop: 24 }}>
              <div><h3 className="s-label">Wander</h3><p style={{ marginTop: 8 }}>Wander represents curiosity, exploration, discovery and the willingness to embrace new experiences.</p></div>
              <div><h3 className="s-label">Revel</h3><p style={{ marginTop: 8 }}>Revel represents celebration, connection and finding joy in life&rsquo;s moments, both big and small.</p></div>
              <div><h3 className="s-label">Together</h3><p style={{ marginTop: 8 }}>Together, they reflect a belief that life is meant to be experienced, shared and celebrated.</p></div>
            </div>
          </div>
        </div>
      </section>
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
            <div className="s-panel" style={{ background: "#fff", border: "1px solid var(--linen)" }}><h2>Our Mission</h2><p style={{ marginTop: 12 }}>To create meaningful, welcoming and personalized event experiences through thoughtful planning, genuine hospitality and attention to the details that matter.</p></div>
            <div className="s-panel" style={{ background: "#fff", border: "1px solid var(--linen)" }}><h2>Our Vision</h2><p style={{ marginTop: 12 }}>To build a trusted, community-minded event services business that brings people together, supports local entrepreneurs and makes meaningful celebrations accessible to people from all walks of life.</p></div>
          </div>
        </div>
      </section>
      <section className="s-section" aria-labelledby="values">
        <div className="s-wrap">
          <h2 id="values" className="s-heading s-center">Our Values</h2>
          <div className="s-grid three">{ABOUT_VALUES.map(([t, d]) => <div key={t} className="s-value" style={{ textAlign: "left" }}>{t}<small>{d}</small></div>)}</div>
        </div>
      </section>
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-panel-olive">
            <h2>{BRAND.tagline}</h2>
            <p>No matter what you&rsquo;re celebrating, where you&rsquo;re coming from or what your vision looks like, there&rsquo;s a place for your story here. Let&rsquo;s create something meaningful together.</p>
            <div className="s-actions"><Link className="s-btn light" href="/contact">Let&rsquo;s Get Connected</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
