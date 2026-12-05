import type { ImageLoader } from "next/image";
import manifest from "@/content/media.generated.json";

export type MediaEntry = {
  width: number;
  height: number;
  widths: number[];
  blurDataURL: string;
};

const photos = manifest.photos as Record<string, MediaEntry>;

export const getPhoto = (name: string): MediaEntry | undefined => photos[name];

/** The smallest pre-generated width that covers `requested`, else the largest. */
export function pickWidth(available: number[], requested: number): number {
  const sorted = [...available].sort((a, b) => a - b);
  return sorted.find((w) => w >= requested) ?? sorted[sorted.length - 1];
}

/**
 * next/image loader for files written by `npm run images`.
 * `src` is the base path without size or extension, e.g. "/photos/group-cafe-table".
 */
export function presizedLoader(widths: number[], ext: "avif" | "webp"): ImageLoader {
  return ({ src, width }) => `${src}-${pickWidth(widths, width)}.${ext}`;
}

/** next/image lists every configured width; collapse entries that point at the same file. */
export function dedupeSrcSet(srcSet: string | undefined): string | undefined {
  if (!srcSet) return srcSet;
  const byUrl = new Map<string, string>();
  for (const candidate of srcSet.split(", ")) {
    const [url] = candidate.split(" ");
    // Keep the largest descriptor for each file, so the browser knows its real width.
    byUrl.set(url, candidate);
  }
  return [...byUrl.values()].join(", ");
}
