import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { dedupeSrcSet, getPhoto, presizedLoader } from "@/lib/media";

type PhotoProps = {
  name: string;
  alt: string;
  /** Matches how wide the photo renders, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string;
  /** CSS object-position for the crop. */
  position?: string;
  className?: string;
  /** Above-the-fold image: load eagerly with high fetch priority. */
  eager?: boolean;
  variant?: "default" | "hero";
};

/**
 * A pre-sized photo (see `npm run images`) as <picture> with AVIF and WebP,
 * built with next/image's getImageProps. The blur placeholder sits behind it as
 * a background, so nothing has to be removed once the photo loads.
 */
export function Photo({ name, alt, sizes, position, className = "", eager, variant = "default" }: PhotoProps) {
  const entry = getPhoto(name);
  const frameClass = `photo-frame ${variant === "hero" ? "photo-frame--hero" : ""} ${className}`;

  if (!entry) {
    return <div className={frameClass} role={alt ? "img" : undefined} aria-label={alt || undefined} />;
  }

  const common = {
    src: `/photos/${name}`,
    alt,
    width: entry.width,
    height: entry.height,
    sizes,
    quality: 72,
    loading: eager ? ("eager" as const) : ("lazy" as const),
    fetchPriority: eager ? ("high" as const) : undefined,
  };
  const avif = getImageProps({ ...common, loader: presizedLoader(entry.widths, "avif") }).props;
  const { srcSet: webpSrcSet, ...img } = getImageProps({
    ...common,
    loader: presizedLoader(entry.widths, "webp"),
  }).props;

  const frameStyle: CSSProperties = {
    backgroundImage: `url("${entry.blurDataURL}")`,
    backgroundSize: "cover",
    backgroundPosition: position ?? "50% 50%",
  };

  return (
    <div className={frameClass} style={frameStyle}>
      <picture>
        <source type="image/avif" srcSet={dedupeSrcSet(avif.srcSet)} sizes={sizes} />
        <source type="image/webp" srcSet={dedupeSrcSet(webpSrcSet)} sizes={sizes} />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
        <img {...img} style={{ objectPosition: position }} decoding={eager ? "sync" : "async"} />
      </picture>
    </div>
  );
}
