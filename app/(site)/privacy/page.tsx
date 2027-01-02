import type { Metadata } from "next";
import { BRAND } from "@/lib/wr/content";

export const metadata: Metadata = { title: { absolute: "Privacy Notice | Wander & Revel Event Services" }, alternates: { canonical: "/privacy" } };

/** Plain description of how the site actually handles data. Owner to review before launch; no invented commitments. */
export default function Privacy() {
  return (
    <section className="s-section"><div className="s-wrap s-stack" style={{ maxWidth: 820 }}>
      <h1>Privacy Notice</h1>
      <p>This notice explains how {BRAND.name} handles information you share through this website.</p>
      <h2>What we collect</h2>
      <p>When you send an inquiry, partnership request, vendor interest form or email signup, we receive the details you enter, such as your name, email, phone number, event details, and any photos or documents you choose to upload. Our website host also records standard technical information, such as IP addresses, to keep the site running and secure.</p>
      <h2>Analytics</h2>
      <p>If we use website analytics, it loads only after you choose &ldquo;Accept&rdquo; on the cookie notice. It helps us understand which pages are useful. You can decline, and the site works the same either way. To change your choice, clear this site&rsquo;s data in your browser.</p>
      <h2>How we use it</h2>
      <p>We use your information to reply to you, prepare proposals, plan services you request and keep records of our conversations. If you opt in to our emails, we&rsquo;ll send occasional updates; every marketing email includes an unsubscribe link, and opting out does not affect replies to your inquiry.</p>
      <h2>Who can see it</h2>
      <p>Submissions are stored in our private website dashboard and are available only to Wander &amp; Revel. Uploaded files are kept private. We use service providers to host the website and send email on our behalf. We don&rsquo;t sell your information.</p>
      <h2>Your choices</h2>
      <p>You can ask us to update or delete your information, or to stop sending marketing emails, by writing to <a className="s-link" href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.</p>
      <p className="s-muted">Last updated: December 2026</p>
    </div></section>
  );
}
