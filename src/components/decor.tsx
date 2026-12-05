/**
 * Accent shapes that echo the logo: round heads (dots) and shoulders (arcs).
 * Purely decorative, hidden from assistive tech.
 */
export function Arc({ className = "", stroke = "var(--cp-orange)", width = 14 }: { className?: string; stroke?: string; width?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" fill="none" className={`pointer-events-none ${className}`}>
      <path d="M10 190V110a100 100 0 0 1 180 0v80" stroke={stroke} strokeWidth={width} strokeLinecap="round" />
    </svg>
  );
}

export function Dot({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`pointer-events-none block rounded-full ${className}`} />;
}

/** Two heads side by side, like the mark. */
export function PeersDots({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 28" className={`pointer-events-none ${className}`}>
      <circle cx="14" cy="14" r="12" fill="currentColor" opacity="0.35" />
      <circle cx="44" cy="14" r="12" fill="var(--cp-orange)" />
    </svg>
  );
}

export function DotGrid({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 96 96" className={`pointer-events-none ${className}`}>
      <defs>
        <pattern id="cp-dot-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="2.25" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="96" height="96" fill="url(#cp-dot-grid)" />
    </svg>
  );
}
