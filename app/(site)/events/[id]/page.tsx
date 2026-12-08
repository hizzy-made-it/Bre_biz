import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplicationForm } from "@/components/wr/SimpleForms";
import { eventDateLabel, readState, timeLabel, todayInMinnesota } from "@/lib/wr/state";

export const dynamic = "force-dynamic";

const find = async (params: Promise<{ id: string }>) => {
  const { id } = await params;
  return readState()?.calendar.find((e) => e.id === id && e.published) ?? null;
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const e = await find(params);
  if (!e) return {};
  return { title: { absolute: `${e.title} | Wander & Revel Event Services` }, description: e.description.slice(0, 160) || `${e.title} on ${eventDateLabel(e.date)}.`, alternates: { canonical: `/events/${e.id}` } };
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const e = await find(params);
  if (!e) notFound();
  const past = e.date < todayInMinnesota();
  const data = { "@context": "https://schema.org", "@type": "Event", name: e.title, startDate: e.startTime ? `${e.date}T${e.startTime}` : e.date, ...(e.endTime ? { endDate: `${e.date}T${e.endTime}` } : {}), eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", ...(e.venue || e.city ? { location: { "@type": "Place", name: e.venue || e.city, address: e.city } } : {}), organizer: { "@type": "Organization", name: "Wander & Revel Event Services" }, ...(e.description ? { description: e.description } : {}) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <section className="s-section"><div className="s-wrap" style={{ maxWidth: 920 }}>
        <p><Link className="s-link" href="/events">← All events</Link></p>
        {e.image && <img src={e.image} alt="" width={1600} height={900} style={{ width: "100%", maxHeight: 460, objectFit: "cover", borderRadius: 12, marginTop: 20 }} />}
        <p className="s-label" style={{ marginTop: 24 }}>{eventDateLabel(e.date)}{past ? " · Past event" : ""}</p>
        <h1 style={{ marginTop: 6 }}>{e.title}</h1>
        <p className="s-tagline" style={{ marginTop: 8 }}>{[e.startTime && `${timeLabel(e.startTime)}${e.endTime ? `–${timeLabel(e.endTime)}` : ""}`, e.venue, e.city].filter(Boolean).join(" · ")}</p>
        {e.description && <div className="s-stack" style={{ marginTop: 20 }}>{e.description.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div>}
      </div></section>
      {e.applicationsOpen && !past && (
        <section className="s-section" aria-labelledby="apply"><div className="s-wrap" style={{ maxWidth: 920 }}>
          <div className="s-panel">
            <h2 id="apply">Vendor Application</h2>
            <p style={{ margin: "8px 0 16px" }}>Submitting an application does not guarantee a space; every application is reviewed.</p>
            {e.applicationTerms && <details className="s-note" style={{ marginBottom: 20 }}><summary style={{ fontWeight: 600, cursor: "pointer" }}>Event terms, fees &amp; requirements</summary><div className="s-stack" style={{ marginTop: 12 }}>{e.applicationTerms.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div></details>}
            <ApplicationForm eventId={e.id} hasTerms={Boolean(e.applicationTerms)} />
          </div>
        </div></section>
      )}
    </>
  );
}
