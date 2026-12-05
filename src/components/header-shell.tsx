"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Compact past this scroll position... */
export const COMPACT_AT = 32;
/** ...and expand again only below this one, so it can't flip back and forth near one threshold. */
export const EXPAND_AT = 8;

/**
 * Sticky header that looks more compact once the page scrolls.
 * Its layout height never changes (the compact look is transform + opacity only,
 * see .site-header in globals.css), so the page below never shifts and Chrome's
 * scroll anchoring has nothing to correct.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setCompact((was) => (was ? y >= EXPAND_AT : y > COMPACT_AT));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header data-compact={compact || undefined} className="site-header on-dark sticky top-0 z-40 text-white">
      <span aria-hidden className="site-header__shadow" />
      <span aria-hidden className="site-header__bar" />
      <div className="site-header__row">{children}</div>
    </header>
  );
}
