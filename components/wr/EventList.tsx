import Link from "next/link";
import type { CalendarEvent } from "@/lib/wr/cms-types";
import { eventDateLabel, timeLabel } from "@/lib/wr/state";

export function EventList({ events }: { events: CalendarEvent[] }) {
  return (
    <div className="s-grid three">
      {events.map((e) => (
        <Link key={e.id} href={`/events/${e.id}`} className="s-card">
          {e.image && <img src={e.image} alt="" loading="lazy" width={800} height={600} />}
          <div className="s-card-body">
            <p className="s-label" style={{ fontSize: 14 }}>{eventDateLabel(e.date)}</p>
            <h3>{e.title}</h3>
            <p>{[e.startTime && `${timeLabel(e.startTime)}${e.endTime ? `–${timeLabel(e.endTime)}` : ""}`, e.venue, e.city].filter(Boolean).join(" · ")}</p>
            {e.applicationsOpen && <p style={{ color: "var(--olive-dark)", fontWeight: 600 }}>Vendor applications open</p>}
            <span className="s-card-more" aria-hidden="true">Details →</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
