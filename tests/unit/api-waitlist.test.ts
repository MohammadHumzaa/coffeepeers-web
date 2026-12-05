import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createWaitlistHandler } from "@/lib/waitlist/handler";
import { createRateLimiter } from "@/lib/waitlist/rate-limit";

type PostFn = (request: Request) => Promise<Response>;

const valid = { name: "Sana Khan", email: "Sana@Example.com", source: "hero", page: "/" };

function request(body: unknown, init: { ip?: string; contentType?: string; raw?: string } = {}) {
  return new Request("http://localhost/api/waitlist", {
    method: "POST",
    headers: {
      "content-type": init.contentType ?? "application/json",
      "x-forwarded-for": init.ip ?? "203.0.113.1",
      "user-agent": "vitest",
    },
    body: init.raw ?? JSON.stringify(body),
  });
}

/** Fresh route module per test, so the in-memory rate limiter starts empty. */
async function loadRoute(env: Record<string, string> = {}): Promise<PostFn> {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  const mod = await import("@/app/api/waitlist/route");
  return mod.POST;
}

describe("POST /api/waitlist (console adapter)", () => {
  let info: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    info = vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("accepts a valid sign-up and logs it", async () => {
    const POST = await loadRoute({ WAITLIST_PROVIDER: "console" });
    const res = await POST(request(valid));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("cache-control")).toBe("no-store");

    expect(info).toHaveBeenCalledTimes(1);
    const logged = JSON.parse(String(info.mock.calls[0][0]).replace("[waitlist] ", ""));
    expect(logged).toMatchObject({
      name: "Sana Khan",
      email: "sana@example.com",
      source: "hero",
      page: "/",
      userAgent: "vitest",
      country: "",
      city: "",
    });
    expect(new Date(logged.timestamp).toString()).not.toBe("Invalid Date");
  });

  it("defaults to the console adapter when WAITLIST_PROVIDER is unset", async () => {
    const POST = await loadRoute();
    const res = await POST(request(valid));
    expect(res.status).toBe(200);
    expect(info).toHaveBeenCalledTimes(1);
  });

  it("returns field errors for invalid input", async () => {
    const POST = await loadRoute();
    const res = await POST(request({ name: "A", email: "nope" }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.error).toBe("validation");
    expect(Object.keys(body.fieldErrors).sort()).toEqual(["email", "name"]);
    expect(info).not.toHaveBeenCalled();
  });

  it("silently accepts but drops honeypot submissions", async () => {
    const POST = await loadRoute();
    const res = await POST(request({ ...valid, website: "http://spam.example" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(info).not.toHaveBeenCalled();
  });

  it("rejects non-JSON, malformed and oversized bodies", async () => {
    const POST = await loadRoute();
    expect((await POST(request(valid, { contentType: "text/plain" }))).status).toBe(415);
    expect((await POST(request(null, { raw: "{not json" }))).status).toBe(400);
    expect((await POST(request({ ...valid, page: "x".repeat(5000) }))).status).toBe(413);
  });

  it("rate limits per IP", async () => {
    const POST = await loadRoute({ WAITLIST_RATE_LIMIT: "2" });
    expect((await POST(request(valid))).status).toBe(200);
    expect((await POST(request(valid))).status).toBe(200);
    const blocked = await POST(request(valid));
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await blocked.json()).error).toBe("rate_limited");
    // Another address is unaffected.
    expect((await POST(request(valid, { ip: "198.51.100.9" }))).status).toBe(200);
  });

  it("returns 500 when the configured provider is unknown", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const POST = await loadRoute({ WAITLIST_PROVIDER: "carrier-pigeon" });
    const res = await POST(request(valid));
    expect(res.status).toBe(500);
    expect((await res.json()).error).toBe("server");
    expect(error).toHaveBeenCalled();
  });
});

describe("createWaitlistHandler", () => {
  it("returns 500 and logs when the adapter fails", async () => {
    const logError = vi.fn();
    const handle = createWaitlistHandler({
      limiter: createRateLimiter({ limit: 10, windowMs: 1000 }),
      getAdapter: () => ({ id: "webhook", save: () => Promise.reject(new Error("down")) }),
      logError,
    });
    const res = await handle(request(valid));
    expect(res.status).toBe(500);
    expect(logError).toHaveBeenCalledOnce();
  });

  it("passes a complete entry to the adapter", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const handle = createWaitlistHandler({
      limiter: createRateLimiter({ limit: 10, windowMs: 1000 }),
      getAdapter: () => ({ id: "console", save }),
      now: () => new Date("2026-10-10T12:00:00Z"),
    });
    await handle(request({ ...valid, source: "pricing" }));
    expect(save).toHaveBeenCalledWith({
      timestamp: "2026-10-10T12:00:00.000Z",
      name: "Sana Khan",
      email: "sana@example.com",
      source: "pricing",
      page: "/",
      userAgent: "vitest",
      country: "",
      city: "",
    });
  });

  it("passes country and city through, trimmed", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const handle = createWaitlistHandler({
      limiter: createRateLimiter({ limit: 10, windowMs: 1000 }),
      getAdapter: () => ({ id: "console", save }),
    });
    const res = await handle(request({ ...valid, country: " Pakistan ", city: " Karachi " }));
    expect(res.status).toBe(200);
    expect(save.mock.calls[0][0]).toMatchObject({ country: "Pakistan", city: "Karachi" });
  });

  it("rejects a city over 80 characters with a field error", async () => {
    const handle = createWaitlistHandler({
      limiter: createRateLimiter({ limit: 10, windowMs: 1000 }),
      getAdapter: () => ({ id: "console", save: vi.fn() }),
    });
    const res = await handle(request({ ...valid, city: "x".repeat(81) }));
    expect(res.status).toBe(400);
    expect((await res.json()).fieldErrors).toEqual({ city: "Please keep the city under 80 characters." });
  });
});
