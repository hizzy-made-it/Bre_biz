import type { Metadata } from "next";
import Link from "next/link";
import { FaqList, FaqSchema } from "@/components/wr/Faq";
import { FaqJump } from "@/components/wr/FaqJump";
import { generalFaq } from "@/lib/wr/cms";
import { readState } from "@/lib/wr/state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: { absolute: "FAQs | Wander & Revel Event Services" }, description: "Answers about booking, pricing, planning, logistics and community collaborations with Wander & Revel Event Services.", alternates: { canonical: "/faq" } };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

export default function FaqPage() {
  const GENERAL_FAQ = generalFaq(readState());
  const cats = GENERAL_FAQ.map((g) => ({ id: slug(g.category), label: g.category }));
  return (
    <>
      <FaqSchema items={GENERAL_FAQ.flatMap((g) => g.items)} />
      <section className="s-section"><div className="s-wrap s-center">
        <h1>A Few Things You Might Be Wondering</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>Because planning should feel exciting, not overwhelming.</p>
      </div></section>
      <section className="s-section"><div className="s-wrap">
        <div className="s-faq-layout">
          <nav className="s-faq-nav" aria-label="FAQ categories">{cats.map((c) => <a key={c.id} href={`#${c.id}`}>{c.label}</a>)}</nav>
          <div>
            <FaqJump categories={cats} />
            {GENERAL_FAQ.map((g) => (
              <section key={g.category} id={slug(g.category)} className="s-faq-group" aria-labelledby={`${slug(g.category)}-h`}>
                <h2 id={`${slug(g.category)}-h`} tabIndex={-1}>{g.category}</h2>
                <FaqList items={g.items} />
              </section>
            ))}
          </div>
        </div>
      </div></section>
      <section className="s-section"><div className="s-wrap"><div className="s-panel-olive"><h2>Still Have Something in Mind?</h2><div className="s-actions"><Link className="s-btn light" href="/contact">Let&rsquo;s Get Connected</Link></div></div></div></section>
    </>
  );
}
