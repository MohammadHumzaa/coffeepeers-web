import type { WaitlistAdapter } from "./adapters";
import { isHoneypotFilled } from "./honeypot";
import { clientIp, type RateLimiter } from "./rate-limit";
import { type FieldErrors, toFieldErrors, waitlistRequestSchema } from "./schema";

export type WaitlistResponse =
  | { ok: true }
  | {
      ok: false;
      error: "bad_request" | "validation" | "rate_limited" | "server";
      fieldErrors?: FieldErrors;
      retryAfterSeconds?: number;
    };

export const MAX_BODY_BYTES = 4096;

type Deps = {
  limiter: RateLimiter;
  getAdapter: () => WaitlistAdapter;
  now?: () => Date;
  logError?: (message: string, error: unknown) => void;
};

const json = (body: WaitlistResponse, status: number, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** POST /api/waitlist: rate limit, honeypot, validate, then store through the adapter. */
export function createWaitlistHandler({ limiter, getAdapter, now = () => new Date(), logError = console.error }: Deps) {
  return async function handle(request: Request): Promise<Response> {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return json({ ok: false, error: "bad_request" }, 415);
    }

    const limit = limiter.check(clientIp(request.headers));
    if (!limit.ok) {
      return json(
        { ok: false, error: "rate_limited", retryAfterSeconds: limit.retryAfterSeconds },
        429,
        { "Retry-After": String(limit.retryAfterSeconds) },
      );
    }

    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
      return json({ ok: false, error: "bad_request" }, 413);
    }

    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return json({ ok: false, error: "bad_request" }, 400);
    }

    // Pretend it worked so bots get no signal, but store nothing.
    if (isHoneypotFilled(body)) return json({ ok: true }, 200);

    const parsed = waitlistRequestSchema.safeParse(body);
    if (!parsed.success) {
      return json({ ok: false, error: "validation", fieldErrors: toFieldErrors(parsed.error) }, 400);
    }

    try {
      await getAdapter().save({
        timestamp: now().toISOString(),
        name: parsed.data.name,
        email: parsed.data.email,
        source: parsed.data.source,
        page: parsed.data.page,
        userAgent: (request.headers.get("user-agent") ?? "").slice(0, 300),
        country: parsed.data.country,
        city: parsed.data.city,
      });
    } catch (error) {
      logError("[waitlist] could not save entry", error);
      return json({ ok: false, error: "server" }, 500);
    }

    return json({ ok: true }, 200);
  };
}
