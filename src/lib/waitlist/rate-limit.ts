export type RateLimitResult = { ok: true } | { ok: false; retryAfterSeconds: number };

export type RateLimiterOptions = {
  /** Requests allowed per key inside the window. */
  limit: number;
  windowMs: number;
  /** Injectable clock for tests. */
  now?: () => number;
  /** Keys tracked at once; the oldest are dropped past this. */
  maxKeys?: number;
};

/**
 * Sliding-window limiter kept in memory.
 * Fine for a single server instance. On serverless or several instances each one
 * keeps its own window, so swap in a shared store (e.g. Redis) before relying on it.
 */
export function createRateLimiter({ limit, windowMs, now = Date.now, maxKeys = 10_000 }: RateLimiterOptions) {
  const hits = new Map<string, number[]>();

  function check(key: string): RateLimitResult {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((at) => t - at < windowMs);

    if (recent.length >= limit) {
      hits.set(key, recent);
      const retryAfterMs = windowMs - (t - recent[0]);
      return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
    }

    recent.push(t);
    // Re-insert so Map order tracks recency, then trim the oldest keys.
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > maxKeys) {
      const oldest = hits.keys().next().value;
      if (oldest !== undefined) hits.delete(oldest);
    }
    return { ok: true };
  }

  return { check, reset: () => hits.clear(), size: () => hits.size };
}

export type RateLimiter = ReturnType<typeof createRateLimiter>;

/** Best-effort client IP from proxy headers (Next.js has no request.ip). */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
