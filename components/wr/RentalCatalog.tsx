"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { RentalItem } from "@/lib/wr/cms-types";

/** Matches the décor wishlist field the inquiry form accepts (2,000 characters). */
const MAX_WISHLIST_CHARS = 2000;

/** Rental listings with a wishlist. Requesting items starts a décor inquiry; nothing is reserved automatically. */
export function RentalCatalog({ items }: { items: RentalItem[] }) {
  const router = useRouter();
  const categories = [...new Set(items.map((i) => i.category))];
  const [active, setActive] = useState("All");
  const [wish, setWish] = useState<Record<string, number>>({});
  const [tooLong, setTooLong] = useState(false);
  const shown = active === "All" ? items : items.filter((i) => i.category === active);
  const chosen = items.filter((i) => wish[i.id]);
  const setQty = (id: string, qty: number) => { setTooLong(false); setWish((w) => { const next = { ...w }; if (qty > 0) next[id] = qty; else delete next[id]; return next; }); };
  const request = () => {
    const lines = chosen.map((i) => `${wish[i.id]} × ${i.name}${i.sku ? ` (${i.sku})` : ""}`).join("\n");
    // Never cut a wishlist short: if it won't fit in one request, say so instead of dropping items.
    if (lines.length > MAX_WISHLIST_CHARS) { setTooLong(true); return; }
    router.push(`/contact?service=decor&items=${encodeURIComponent(lines)}`);
  };
  return (
    <>
      {categories.length > 1 && (
        <div className="s-filters" role="group" aria-label="Filter rentals">
          {["All", ...categories].map((c) => <button key={c} type="button" aria-pressed={active === c} onClick={() => setActive(c)}>{c}</button>)}
        </div>
      )}
      <div className="s-grid three">
        {shown.map((i) => (
          <article key={i.id} className="s-card">
            {i.image && <img src={i.image} alt={i.name} loading="lazy" width={800} height={600} />}
            <div className="s-card-body">
              <h3>{i.name}</h3>
              {i.description && <p>{i.description}</p>}
              <dl style={{ margin: 0, fontSize: 15, display: "grid", gridTemplateColumns: "auto 1fr", gap: "2px 12px" }}>
                {([["Item #", i.sku], ["Material", i.material], ["Color", i.color], ["Size", i.dimensions], ["Quantity owned", String(i.quantity)]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt className="s-muted">{k}</dt><dd style={{ margin: 0 }}>{v}</dd></div>)}
              </dl>
              <div style={{ marginTop: "auto", paddingTop: 12 }}>
                {wish[i.id] ? (
                  <div className="s-field">
                    <label htmlFor={`q-${i.id}`}>Quantity wanted</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input id={`q-${i.id}`} type="number" min={1} max={Math.max(1, i.quantity)} value={wish[i.id]} onChange={(e) => setQty(i.id, Math.max(0, Math.min(i.quantity || 999, Number(e.target.value) || 0)))} />
                      <button type="button" className="s-btn ghost" onClick={() => setQty(i.id, 0)}>Remove</button>
                    </div>
                  </div>
                ) : <button type="button" className="s-btn ghost" style={{ width: "100%" }} onClick={() => setQty(i.id, 1)}>Add to Wishlist</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="s-panel" style={{ marginTop: 32, ...(chosen.length ? { position: "sticky" as const, bottom: 12, boxShadow: "0 12px 30px rgba(40,41,37,.15)" } : {}) }} aria-live="polite">
        <h2 style={{ fontSize: 22 }}>Your Wishlist{chosen.length ? ` (${chosen.length})` : ""}</h2>
        {chosen.length ? <>
          <ul className="s-list">{chosen.map((i) => <li key={i.id}>{wish[i.id]} × {i.name}</li>)}</ul>
          {tooLong && <p className="s-alert" role="alert" style={{ marginTop: 12 }}>Your wishlist is too long to send in one request. Please remove a few items and send them in a second request, or mention them in your notes.</p>}
          <div className="s-actions" style={{ marginTop: 16 }}><button type="button" className="s-btn" onClick={request}>Request Availability</button></div>
          <p className="s-muted" style={{ marginTop: 10, fontSize: 14 }}>A request isn&rsquo;t a reservation. We&rsquo;ll confirm availability, pricing and terms with you.</p>
        </> : <p style={{ marginTop: 8 }}>Add items to ask about availability for your date.</p>}
      </div>
    </>
  );
}
