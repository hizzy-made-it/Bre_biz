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
      <div className="mx-card">
        <BrandLogo className="mx-logo" />
        <p className="mx-eyebrow">Coming soon</p>
        <h1 className="mx-title">Our new website is on its way</h1>
        <p className="mx-script">A Place for Every Story.</p>
        <p className="mx-copy">
          We&rsquo;re refreshing our site to better share the celebrations we create. We&rsquo;re still planning and
          booking events, so please reach out anytime.
        </p>
        <div className="mx-contact">
          {phone && <a className="mx-button" href={"tel:" + phone.replace(/[^\d+]/g, "")}>Call {phone}</a>}
          {email && <a className="mx-button mx-button-ghost" href={"mailto:" + email}>{email}</a>}
        </div>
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
