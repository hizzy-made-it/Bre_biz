import type { Faq } from "@/lib/wr/content";

/** Native <details> accordions: collapsed by default, keyboard and screen-reader accessible, crawlable. */
export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="s-faq">
      {items.map((item) => (
        <details key={item.q}>
          <summary>{item.q}</summary>
          <div><p>{item.a}</p></div>
        </details>
      ))}
    </div>
  );
}

/** FAQPage structured data for the questions shown on a page. */
export function FaqSchema({ items }: { items: Faq[] }) {
  const data = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
