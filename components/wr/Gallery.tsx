"use client";
import { useEffect, useRef, useState } from "react";

export type Photo = { id: string; src: string; title: string; filter: string; credit?: string };

/** Filterable photo grid with an accessible lightbox. Empty categories are not shown. */
export function Gallery({ photos, filters }: { photos: Photo[]; filters: string[] }) {
  const available = filters.filter((f) => photos.some((p) => p.filter === f));
  const [active, setActive] = useState("All");
  const shown = active === "All" ? photos : photos.filter((p) => p.filter === active);
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);
  useEffect(() => {
    if (index === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIndex((i) => (i === null ? i : (i + 1) % shown.length));
      if (e.key === "ArrowLeft") setIndex((i) => (i === null ? i : (i - 1 + shown.length) % shown.length));
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [index, shown.length]);

  const item = index !== null ? shown[index] : null;
  return (
    <>
      {available.length > 1 && (
        <div className="s-filters" role="group" aria-label="Filter photos">
          {["All", ...available].map((f) => <button key={f} type="button" aria-pressed={active === f} onClick={() => setActive(f)}>{f === "All" ? "All Events" : f}</button>)}
        </div>
      )}
      <div className="s-photos">
        {shown.map((p, i) => (
          <div key={p.id}>
            <button type="button" className="s-photo" onClick={(e) => { opener.current = e.currentTarget; setIndex(i); }} aria-label={`Open photo: ${p.title}`}>
              <img src={p.src} alt={p.title} loading="lazy" width={600} height={600} />
            </button>
            {p.credit && <p className="s-photo-label">{p.credit}</p>}
          </div>
        ))}
      </div>
      <dialog ref={dialog} className="s-lightbox" aria-label={item?.title ?? "Photo"} onClose={() => { setIndex(null); opener.current?.focus(); }} onClick={(e) => { if (e.target === dialog.current) setIndex(null); }}>
        {item && <>
          <img src={item.src} alt={item.title} />
          <div className="s-lightbox-bar">
            <button type="button" aria-label="Previous photo" onClick={() => setIndex((index! - 1 + shown.length) % shown.length)}>‹</button>
            <span>{item.title}{item.credit ? ` · ${item.credit}` : ""} · {index! + 1} of {shown.length}</span>
            <span style={{ display: "flex", gap: 8 }}>
              <button type="button" aria-label="Next photo" onClick={() => setIndex((index! + 1) % shown.length)}>›</button>
              <button type="button" aria-label="Close" onClick={() => setIndex(null)}>×</button>
            </span>
          </div>
        </>}
      </dialog>
    </>
  );
}
