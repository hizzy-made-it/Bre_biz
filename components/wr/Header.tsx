"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SERVICES, servicePath } from "@/lib/wr/content";

/** Header: original logo, Home, About, Services dropdown (six services), Gallery, Events, Contact. */
export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [services, setServices] = useState(false);
  const groupRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const servicesRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Return focus to a visible control: the menu button on mobile, otherwise Services.
      const mobile = toggleRef.current && getComputedStyle(toggleRef.current).display !== "none";
      const inNav = document.activeElement?.closest("#s-nav");
      setServices(false); setOpen(false);
      if (inNav) (mobile ? toggleRef.current : servicesRef.current)?.focus();
    };
    const onClick = (e: MouseEvent) => { if (groupRef.current && !groupRef.current.contains(e.target as Node)) setServices(false); };
    addEventListener("keydown", onKey); addEventListener("click", onClick);
    return () => { removeEventListener("keydown", onKey); removeEventListener("click", onClick); };
  }, []);
  const current = (href: string) => (path === href ? "page" : undefined);
  return (
    <header className="s-header">
      <div className="s-wrap s-header-inner">
        <Link href="/" className="s-logo" aria-label="Wander & Revel Event Services home">
          <img src="/images/wander-revel-logo.png" alt="Wander & Revel Event Services" width={1536} height={1024} />
        </Link>
        <button ref={toggleRef} type="button" className="s-menu-toggle" aria-expanded={open} aria-controls="s-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
        </button>
        <nav id="s-nav" aria-label="Main" className={open ? "s-nav open" : "s-nav"} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) { setOpen(false); setServices(false); } }}>
          <Link href="/" aria-current={current("/")}>Home</Link>
          <Link href="/about" aria-current={current("/about")}>About</Link>
          <div ref={groupRef} className={services ? "s-nav-group open" : "s-nav-group"}>
            <button ref={servicesRef} type="button" aria-expanded={services} aria-controls="s-services-menu" onClick={() => setServices(!services)}>
              Services
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4"><path d={services ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} /></svg>
            </button>
            <div id="s-services-menu" className="s-dropdown">
              {SERVICES.map((s) => <Link key={s.slug} href={servicePath(s)} aria-current={current(servicePath(s))}>{s.name}</Link>)}
            </div>
          </div>
          <Link href="/gallery" aria-current={current("/gallery")}>Gallery</Link>
          <Link href="/events" aria-current={current("/events")}>Events</Link>
          <Link href="/contact" className="s-btn" aria-current={current("/contact")}>Contact</Link>
        </nav>
      </div>
    </header>
  );
}
