"use client";

import { useEffect } from "react";

/**
 * Scroll reveal for [data-reveal] elements, without ever hiding painted content.
 *
 * The server HTML is always fully visible. On mount, only elements that are still
 * entirely below the viewport (so nobody has seen them yet) get `reveal-pending`;
 * they animate in once they scroll into view. Anything on screen or above it at
 * load is left alone, so it never animates from hidden. With reduced motion, or
 * without IntersectionObserver, nothing is hidden at all.
 */
export function RevealObserver() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const below = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    below.forEach((el) => el.classList.add("reveal-pending"));

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          // Attach the transition first, then drop the hidden state on the next frame.
          el.classList.add("reveal-in");
          requestAnimationFrame(() => el.classList.remove("reveal-pending"));
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    below.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      // If this page is hidden (e.g. kept by <Activity>), never leave anything invisible.
      below.forEach((el) => el.classList.remove("reveal-pending"));
    };
  }, []);

  return null;
}
