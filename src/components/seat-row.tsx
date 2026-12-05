/** Initials-avatar backgrounds from the app (DESIGN_TOKENS.md), all with navy initials. */
const AVATAR_BACKGROUNDS = ["#F6D9B8", "#F2C9A5", "#E9D8C3", "#D9E4DC", "#F3DCD4", "#E6DCC8", "#D7E1EC", "#EFDDA9"];

/** Stable colour per person, like the app's hash of the user id. */
function avatarBackground(key: string) {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_BACKGROUNDS[hash % AVATAR_BACKGROUNDS.length];
}

type SeatRowProps = {
  /** Initials of the guests who have a place (taken seats only, at most 5 shown). */
  taken: readonly string[];
  /** Seats left for guests. */
  open: number;
  /** "3 seats left · table of 6", or "· table of 6" when full. */
  text: string;
  /** Shown as a pill before the text when no seats are left. */
  fullLabel: string;
  /** Read by screen readers instead of the faces and text, e.g. "3 of 5 guest seats open, table of 6". */
  label: string;
};

/**
 * The app's seat row: faces of the TAKEN guest seats only (overlapping, white rings), then one
 * short line. No host face (the card names the host) and no empty circles. "1 seat left" is
 * OrangeInk; a full table shows a "Full" pill. One line, never wraps.
 */
export function SeatRow({ taken, open, text, fullLabel, label }: SeatRowProps) {
  const faces = taken.slice(0, 5);
  return (
    <div role="img" aria-label={label} className="flex items-center gap-2.5 whitespace-nowrap">
      {faces.length > 0 && (
        <span className="flex items-center">
          {faces.map((initials, i) => (
            <span
              key={initials}
              className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-navy ring-2 ring-surface ${i > 0 ? "-ml-2" : ""}`}
              style={{ background: avatarBackground(initials) }}
            >
              {initials}
            </span>
          ))}
        </span>
      )}
      <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
        {open === 0 && (
          <span className="rounded-full bg-neutral-container px-2.5 py-0.5 text-xs font-semibold text-navy">{fullLabel}</span>
        )}
        <span className={`truncate ${open === 1 ? "text-orange-ink" : "text-muted"}`}>{text}</span>
      </span>
    </div>
  );
}
