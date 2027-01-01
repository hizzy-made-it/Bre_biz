import type { Metadata } from "next";
import Link from "next/link";
import "./site.css";
import { Header } from "@/components/wr/Header";
import { Footer } from "@/components/wr/Footer";

export const metadata: Metadata = { title: { absolute: "Page Not Found | Wander & Revel Event Services" }, robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrs">
      <Header />
      <main id="main">
        <section className="s-section"><div className="s-wrap s-center" style={{ maxWidth: 760 }}>
          <h1>A Little Off the Beaten Path</h1>
          <p className="s-tagline" style={{ marginTop: 10 }}>Sometimes the best stories begin with an unexpected detour.</p>
          <p style={{ marginTop: 16 }}>We couldn&rsquo;t find the page you were looking for, but we&rsquo;d love to help you find your way back.</p>
          <div className="s-actions"><Link className="s-btn" href="/">Back to the Beginning</Link><Link className="s-btn ghost" href="/#services">Explore Our Services</Link></div>
        </div></section>
      </main>
      <Footer />
    </div>
  );
}
