/**
 * Olive-and-gold compass used only on the Mobile Bartending / Compass Collections page.
 * A drawn placeholder: replace with the owner-supplied compass artwork when available (spec §1, §7).
 */
export function Compass() {
  return (
    <svg className="s-compass" viewBox="0 0 120 120" role="img" aria-label="Compass">
      <circle cx="60" cy="60" r="54" fill="none" stroke="#B49A64" strokeWidth="2" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="#B49A64" strokeWidth="1" strokeDasharray="3 4" />
      <path d="M60 10 L68 60 L60 110 L52 60 Z" fill="#747C62" />
      <path d="M10 60 L60 52 L110 60 L60 68 Z" fill="#B49A64" />
      <path d="M60 10 L68 60 L60 60 Z" fill="#49563E" />
      <circle cx="60" cy="60" r="5" fill="#fff" stroke="#49563E" strokeWidth="2" />
      <g fontFamily="Georgia,serif" fontSize="11" fill="#49563E" textAnchor="middle">
        <text x="60" y="8" dy="-1">N</text><text x="60" y="120">S</text><text x="116" y="64">E</text><text x="4" y="64">W</text>
      </g>
    </svg>
  );
}
