// A map-style picture drawn with our own SVG (owner's instruction): soft blocks and streets in the stone colours
// and a burgundy pin. It is only a picture, not a real map, so there is no map service, no external image and no
// text in it; screen readers skip it. It is the whole map when the event page has no Google key, and the picture
// behind the real embedded map (`EmbeddedMap`) while that loads.
export function MapPicture() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className="block h-44 w-full rounded-lg"
    >
      <rect width="400" height="200" className="fill-stone-frame" />
      {/* Blocks */}
      <g className="fill-stone-muted">
        <rect x="14" y="14" width="86" height="62" rx="6" />
        <rect x="118" y="14" width="96" height="62" rx="6" />
        <rect x="14" y="100" width="86" height="86" rx="6" />
        <rect x="236" y="14" width="68" height="62" rx="6" />
        <rect x="322" y="100" width="64" height="86" rx="6" />
        <rect x="236" y="100" width="68" height="40" rx="6" />
      </g>
      {/* A park */}
      <rect x="118" y="100" width="96" height="86" rx="10" className="fill-teal-light" />
      {/* Streets */}
      <g className="stroke-white" strokeLinecap="round" fill="none">
        <path d="M0 88 H400" strokeWidth="14" />
        <path d="M108 0 V200" strokeWidth="12" />
        <path d="M225 0 V200" strokeWidth="12" />
        <path d="M313 0 V200" strokeWidth="10" />
        <path d="M0 150 C80 150 150 196 400 160" strokeWidth="8" />
        <path d="M225 88 L400 30" strokeWidth="6" />
      </g>
      {/* The pin */}
      <ellipse cx="225" cy="112" rx="11" ry="4" className="fill-ink/15" />
      <path
        d="M225 108 C225 108 209 90 209 77 A16 16 0 0 1 241 77 C241 90 225 108 225 108 Z"
        className="fill-burgundy"
      />
      <circle cx="225" cy="77" r="6" className="fill-white" />
    </svg>
  );
}
