import type { CSSProperties } from "react";

/** Stagger index for [data-reveal] items (90 ms apart, see globals.css). */
export const revealStyle = (index: number) => ({ "--reveal-i": index }) as CSSProperties;
