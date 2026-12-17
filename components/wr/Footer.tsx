import Link from "next/link";
import { BRAND, SERVICES, servicePath } from "@/lib/wr/content";
import { BuildCredit } from "@/components/site/BuildCredit";

export function Footer() {
  return (
    <footer className="s-footer">
      <div className="s-wrap">
        <div className="s-footer-grid">
          <div>
            <Link href="/" aria-label="Wander & Revel Event Services home"><img src="/images/wander-revel-logo.png" alt="Wander & Revel Event Services" width={1536} height={1024} /></Link>
            <p className="s-tagline" style={{ fontSize: 20, marginTop: 8 }}>{BRAND.tagline}</p>
            <p style={{ marginTop: 6 }}>{BRAND.location}</p>
          </div>
          <div>
            <h2>Services</h2>
            <ul>{SERVICES.map((s) => <li key={s.slug}><Link href={servicePath(s)}>{s.name}</Link></li>)}</ul>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/gallery">Gallery &amp; Portfolio</Link></li>
              <li><Link href="/events">Upcoming Events</Link></li>
              <li><Link href="/rentals">Rental Inventory</Link></li>
              <li><Link href="/partnerships">Venue &amp; Vendor Partnerships</Link></li>
              <li><Link href="/faq">FAQs</Link></li>
            </ul>
          </div>
          <div>
            <h2>Get in touch</h2>
            <ul>
              <li><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></li>
              <li><a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram {BRAND.instagram}</a></li>
              <li><Link href="/contact">Contact &amp; Inquiry</Link></li>
            </ul>
          </div>
        </div>
        <div className="s-footer-bottom">
          <span>© {new Date().getFullYear()} {BRAND.name}</span>
          <span><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></span>
          <BuildCredit />
        </div>
      </div>
    </footer>
  );
}
