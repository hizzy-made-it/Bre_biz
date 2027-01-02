import Link from "next/link";
import type { ReactNode } from "react";
import { COMPASS_COLLECTIONS, type Service } from "@/lib/wr/content";
import { FaqList, FaqSchema } from "./Faq";

/** Shared editorial layout for all six service pages (spec §6). */
export function ServicePage({ service, introTop, afterRows, extrasNode, ctaHref }: { service: Service; introTop?: ReactNode; afterRows?: ReactNode; extrasNode?: ReactNode; ctaHref?: string }) {
  const href = ctaHref ?? `/contact?service=${service.key}`;
  return (
    <>
      <FaqSchema items={service.faqs} />
      <section className="s-section">
        <div className="s-wrap">
          <div className="s-panel" style={{ padding: 0, overflow: "hidden" }}>
            <img src={service.heroImage} alt={service.heroAlt} width={1600} height={900} style={{ width: "100%", height: "min(52vh,480px)", objectFit: "cover" }} fetchPriority="high" />
            <div className="s-center" style={{ padding: "40px 20px 44px" }}>
              {introTop}
              <h1>{service.name}</h1>
              <p className="s-tagline" style={{ marginTop: 8 }}>{service.tagline}</p>
              <p className="s-lead" style={{ marginTop: 16 }}>{service.intro}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="s-section" aria-labelledby="rows-title">
        <div className="s-wrap">
          <h2 id="rows-title" className="s-heading">{service.rowsTitle}</h2>
          {service.rows.map((row, index) => (
            <article key={row.label} className={row.image ? "s-row" : "s-row no-image"}>
              {row.image && <img src={row.image} alt={row.alt ?? ""} loading="lazy" width={800} height={1000} />}
              <div>
                <h3 className="s-label">{row.label}</h3>
                <p className="s-subtitle">{row.title}</p>
                <p>{row.body}</p>
                {row.items && <ul className="s-list cols">{row.items.map((i) => <li key={i}>{i}</li>)}</ul>}
                {service.key === "bartending" && COMPASS_COLLECTIONS[index] && <p><Link className="s-link" href={`/contact?service=bartending&collection=${encodeURIComponent(COMPASS_COLLECTIONS[index])}`}>Ask about {row.label}</Link></p>}
              </div>
            </article>
          ))}
        </div>
      </section>

      {afterRows}

      {(service.extras.length > 0 || extrasNode) && (
        <section className="s-section" aria-labelledby="extras-title">
          <div className="s-wrap">
            <div className="s-panel">
              <h2 id="extras-title">{service.extrasTitle}</h2>
              {extrasNode ?? <ul className="s-extras">{service.extras.map((e) => <li key={e}>{e}</li>)}</ul>}
            </div>
          </div>
        </section>
      )}

      <section className="s-section" aria-labelledby="scope-title">
        <div className="s-wrap">
          <div className="s-panel" style={{ background: "#fff", border: "1px solid var(--linen)" }}>
            <h2 id="scope-title">{service.scopeTitle}</h2>
            <div className="s-stack" style={{ marginTop: 16 }}>{service.scope.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
        </div>
      </section>

      <section className="s-section" aria-labelledby="faq-title">
        <div className="s-wrap">
          <h2 id="faq-title" className="s-heading">Frequently Asked Questions</h2>
          <FaqList items={service.faqs} />
          <p style={{ marginTop: 20 }}>More questions? See our <Link className="s-link" href="/faq">general FAQs</Link>.</p>
        </div>
      </section>

      <section className="s-section">
        <div className="s-wrap">
          <div className="s-panel-olive">
            <h2>{service.ctaTitle}</h2>
            <div className="s-actions"><Link className="s-btn light" href={href}>{service.ctaButton}</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
