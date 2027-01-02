"use client";
import { useEffect, useState } from "react";

const KEY = "wr-analytics-consent";
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }

function load(id: string) {
  if (document.getElementById("wr-ga")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement("script");
  s.id = "wr-ga"; s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/** Google Analytics loads only after the visitor accepts. No choice = no analytics. */
export function Analytics({ id }: { id: string }) {
  const [choice, setChoice] = useState<string | null>("pending");
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
    if (saved === "granted") load(id);
    const t = setTimeout(() => setChoice(saved), 0);
    return () => clearTimeout(t);
  }, [id]);
  const decide = (value: "granted" | "denied") => {
    try { localStorage.setItem(KEY, value); } catch { /* storage blocked */ }
    if (value === "granted") load(id);
    setChoice(value);
  };
  if (choice !== null) return null;
  return (
    <div role="region" aria-label="Cookie choice" style={{ position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 60, maxWidth: 560, margin: "0 auto", background: "#fff", border: "1px solid var(--linen)", borderRadius: 16, padding: 18, boxShadow: "0 18px 40px rgba(40,41,37,.16)" }}>
      <p style={{ fontSize: 15 }}>We&rsquo;d like to use analytics cookies to understand how visitors use our site. See our <a className="s-link" href="/privacy">privacy notice</a>.</p>
      <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
        <button type="button" className="s-btn" onClick={() => decide("granted")}>Accept</button>
        <button type="button" className="s-btn ghost" onClick={() => decide("denied")}>Decline</button>
      </div>
    </div>
  );
}
