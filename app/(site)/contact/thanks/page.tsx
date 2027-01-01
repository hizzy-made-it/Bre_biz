import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: { absolute: "Thank You | Wander & Revel Event Services" }, robots: { index: false } };

export default async function Thanks({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const ref = (await searchParams).ref;
  return (
    <section className="s-section"><div className="s-wrap s-center" style={{ maxWidth: 760 }}>
      <h1>Something Wonderful Begins Here</h1>
      <div className="s-stack" style={{ marginTop: 20 }}>
        <p>Thank you for sharing a little piece of your story with us. Your inquiry has been received!</p>
        <p>We&rsquo;re looking forward to learning more about your celebration and exploring how we can bring your vision to life.</p>
        <p>Keep an eye on your inbox. We&rsquo;ll be in touch soon.</p>
        {typeof ref === "string" && /^WR-[A-Z0-9]{8}$/.test(ref) && <p className="s-muted">Your reference: {ref}</p>}
      </div>
      <div className="s-actions"><Link className="s-btn" href="/">Return to Homepage</Link></div>
    </div></section>
  );
}
