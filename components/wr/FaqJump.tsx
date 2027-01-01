"use client";
/** Mobile category picker for the FAQ page; jumps to the chosen category. */
export function FaqJump({ categories }: { categories: { id: string; label: string }[] }) {
  return (
    <div className="s-faq-select s-field">
      <label htmlFor="faq-cat">Jump to a category</label>
      <select id="faq-cat" defaultValue="" onChange={(e) => { const el = document.getElementById(e.target.value); if (el) { el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); (el.querySelector("h2") as HTMLElement | null)?.focus(); } }}>
        <option value="" disabled>Choose a category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
    </div>
  );
}
