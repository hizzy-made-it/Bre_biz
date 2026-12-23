import { BuildCredit } from "./BuildCredit";
import { BrandLogo } from "@/components/BrandLogo";
import { readContent } from "@/lib/site-defaults";

const safeLink = (value: string) => (/^https:\/\/[^\s"<>]+$/.test(value) ? value : "");

/** Simple branded "refreshing the site" page shown while MAINTENANCE_MODE is on. */
export default function MaintenancePage({ content }: { content: Record<string, string> }) {
  const c = (key: string) => readContent(content, key);
  const email = c("contact.email");
  const phone = c("contact.phone");
  const instagram = safeLink(c("contact.instagram"));
  const facebook = safeLink(c("contact.facebook"));
  const area = c("contact.area");
  return (
    <main className="mx-page" id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Wander & Revel Event Services",
        url: "https://www.wanderandrevelevents.com/",
        areaServed: "Minnesota",
        sameAs: [instagram, facebook].filter(Boolean),
      }).replace(/</g, "\\u003c") }} />
      <div className="mx-card">
        <BrandLogo className="mx-logo" />
        <p className="mx-eyebrow">Coming soon</p>
        <h1 className="mx-title">Minnesota weddings &amp; private events</h1>
        <p className="mx-script">A Place for Every Story.</p>
        <p className="mx-copy">
          Wander &amp; Revel is booking wedding coordination, mobile bartending and event styling while our new website takes shape. Tell us your date, venue or city, guest count and the help you need so we can check availability.
        </p>
        <div className="mx-contact">
          {phone && <a className="mx-button" href={"tel:" + phone.replace(/[^\d+]/g, "")}>Call {phone}</a>}
          {email && <a className="mx-button mx-button-ghost" href={"mailto:" + email}>{email}</a>}
        </div>
        <h2 className="mx-eyebrow" style={{ marginTop: "1.5rem" }}>Good plans start with a conversation</h2>
        <p className="mx-copy">
          For wedding coordination, tell us what you’ve booked and which details you’d like help managing. For mobile bartending, let us know your reception hours and whether the venue has a bar. Planning a private party? Share the occasion and the look you have in mind. If you’re still choosing a date, a season or a few possible weekends is a great place to start.
        </p>
        <details className="mx-copy">
          <summary style={{ cursor: "pointer" }}>What should I put in my first email?</summary>
          <p style={{ marginTop: "0.75rem" }}>
            Try this example and fill in what you know. “We’re planning a [type of event] in [city] for about [number] guests on [date]. We’d love help with [services]. Our venue is [name or still looking]. What else would you need to check availability? The best way to reach me is [phone or email].”
          </p>
        </details>
        {(instagram || facebook) && (
          <p className="mx-social">
            {instagram && <a href={instagram} target="_blank" rel="noopener">Instagram</a>}
            {instagram && facebook && <span aria-hidden="true"> · </span>}
            {facebook && <a href={facebook} target="_blank" rel="noopener">Facebook</a>}
          </p>
        )}
        {area && <p className="mx-area">{area}</p>}
      </div>
      <footer className="mx-foot">
        <span>© {new Date().getFullYear()} Wander &amp; Revel Event Services</span>
        <BuildCredit />
      </footer>
    </main>
  );
}
