/**
 * The logo art has a baked #131F2F background, so it only ever sits inside a
 * rounded logoNavy tile (or directly on a logoNavy surface).
 */
export function LogoTile({ size = 40, className = "" }: { size?: number; className?: string }) {
  const file = size <= 40 ? 80 : size <= 64 ? 128 : 256;
  return (
    <span
      className={`inline-block shrink-0 overflow-hidden bg-logo-navy align-middle ${className}`}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny fixed-size asset, pre-sized by npm run images */}
      <img
        src={`/brand/mark-${file}.webp`}
        width={size}
        height={size}
        alt=""
        decoding="async"
        className="block size-full"
      />
    </span>
  );
}

/** "Coffee" in white + "Peers" in orange. Always on logoNavy (orange on logoNavy is 5.59:1). */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-bold tracking-[-0.01em] ${className}`}>
      <span className="text-white">Coffee</span>
      <span className="text-orange">Peers</span>
    </span>
  );
}
