import type { Metadata } from "next";
import Link from "next/link";
import MaintenancePage from "@/components/site/MaintenancePage";
import { comingSoon } from "@/lib/maintenance";
import { BRAND, HOME, SERVICES, servicePath } from "@/lib/wr/content";
import { FOUNDER_PORTRAIT, founderPortraitAvailable, portfolioPhotos } from "@/lib/wr/photos";
import { NewsletterForm } from "@/components/wr/SimpleForms";
import { homeCopy } from "@/lib/wr/cms";
import { readState, todayInMinnesota } from "@/lib/wr/state";
import { EventList } from "@/components/wr/EventList";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Search listing for the Coming Soon page, unchanged from the live holding page. */
const SOON_TITLE = "Minnesota Wedding & Event Services | Wander & Revel";
const SOON_SUMMARY = "Thoughtful wedding coordination, mobile bartending, private events, styling, and customized event support.";
const COMING_SOON_METADATA: Metadata = {
  title: { absolute: SOON_TITLE },
  description: `A Place for Every Story. ${SOON_SUMMARY}`,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Wander & Revel Event Services", title: SOON_TITLE, description: SOON_SUMMARY, images: [{ url: "/images/wander-revel-logo.png", alt: "Wander & Revel Event Services" }] },
  twitter: { card: "summary_large_image", title: SOON_TITLE, description: SOON_SUMMARY, images: ["/images/wander-revel-logo.png"] },
};

export async function generateMetadata(): Promise<Metadata> {
  if (await comingSoon()) return COMING_SOON_METADATA;
  return { title: { absolute: "Wander & Revel Event Services | Minnesota & Beyond" }, alternates: { canonical: "/" } };
}

/** Old single-page links (/#about, /#inquire …) move to their dedicated pages. */
const HASH_REDIRECT = `(function(){var m={about:'/about',services:'/#services',events:'/events',gallery:'/gallery',highlights:'/gallery',inquire:'/contact',inquiry:'/contact',book:'/contact',journal:'/'};var h=location.hash.slice(1);if(m[h]&&m[h]!=='/#'+h)location.replace(m[h]);})();`;

export default async function Home() {
  if (await comingSoon()) return <MaintenancePage content={readState()?.content ?? {}} />;
  const photos = portfolioPhotos().slice(0, 6);
  const state = readState();
  const copy = homeCopy(state);
  const today = todayInMinnesota();
  const upcoming = (state?.calendar ?? []).filter((e) => e.published && e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const portrait = founderPortraitAvailable();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: HASH_REDIRECT }} />
      <div className="s-hero-photo">
        <img src={copy.heroImage} alt="Guests gathered for a celebration" width={1600} height={1000} fetchPriority="high" />
      </div>
      <section className="s-intro">
        <div className="s-wrap s-center">
          <h1 className="s-hero-title">{BRAND.tagline}</h1>
          <p className="s-lead">{copy.intro}</p>
          <div className="s-actions">
            <a className="s-btn" href="#services">Explore Our Services</a>
            <Link className="s-btn ghost" href="/contact">Let&rsquo;s Plan Your Celebration</Link>
          </div>
        </div>
      </section>

      <section className="s-section" id="services" aria-labelledby="services-title" style={{ scrollMarginTop: 90 }}>
        <div className="s-wrap">
          <div className="s-heading s-center">
            <h2 id="services-title">{BRAND.servicesHeading}</h2>
            <p className="s-tagline">{HOME.servicesSub}</p>
          </div>
          <div className="s-grid three">
            {SERVICES.map((s) => (
              <Link key={s.slug} href={servicePath(s)} className="s-card">
                <img src={s.heroImage} alt="" loading="lazy" width={800} height={600} />
                <div className="s-card-body"><h3>{s.name}</h3><p>{s.cardText}</p><span className="s-card-more" aria-hidden="true">Learn more →</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="s-section" aria-labelledby="founder-title">
        <div className="s-wrap">
          <div className="s-split portrait">
            {portrait
              ? <img className="s-portrait" src={FOUNDER_PORTRAIT} alt="Breanna, founder and owner of Wander & Revel Event Services" />
              : <div className="s-portrait-placeholder" role="img" aria-label="Founder portrait coming soon">Founder portrait</div>}
            <div>
              <h2 id="founder-title">{copy.founderTitle}</h2>
              <p style={{ marginTop: 16 }}>{copy.founderBody}</p>
              <div className="s-actions"><Link className="s-btn ghost" href="/about">Get to Know Our Story</Link></div>
            </div>
          </div>
        </div>
      </section>

      <section className="s-section" aria-label="Our values">
        <div className="s-wrap"><div className="s-values">{HOME.values.map((v) => <div key={v} className="s-value">{v}</div>)}</div></div>
      </section>

      {photos.length > 0 && (
        <section className="s-section" aria-labelledby="portfolio-title">
          <div className="s-wrap">
            <div className="s-heading s-center"><h2 id="portfolio-title">Moments Worth Remembering</h2></div>
            <div className="s-photos">{photos.map((p) => <img key={p.id} src={p.src} alt={p.title} loading="lazy" width={600} height={600} style={{ aspectRatio: "1", objectFit: "cover", borderRadius: 12 }} />)}</div>
            <div className="s-actions" style={{ justifyContent: "center" }}><Link className="s-btn ghost" href="/gallery">View the Gallery</Link></div>
          </div>
        </section>
      )}

      <section className="s-section" aria-labelledby="events-title">
        <div className="s-wrap">
          <div className="s-panel s-center">
            <h2 id="events-title">Good Things Happen Together</h2>
            {upcoming.length
              ? <div style={{ marginTop: 20, textAlign: "left" }}><EventList events={upcoming} /></div>
              : <p className="s-lead" style={{ marginTop: 12 }}>Markets, community gatherings and collaborations are in the works. Join our list to hear about confirmed dates first.</p>}
            <div style={{ marginTop: 24 }}><NewsletterForm /></div>
            <p style={{ marginTop: 16 }}><Link className="s-link" href="/events">See upcoming events</Link></p>
          </div>
        </div>
      </section>

      <section className="s-section">
        <div className="s-wrap">
          <div className="s-panel-olive">
            <h2>{copy.finalTitle}</h2>
            <p>{copy.finalBody}</p>
            <div className="s-actions"><Link className="s-btn light" href="/contact">Let&rsquo;s Start Planning</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
