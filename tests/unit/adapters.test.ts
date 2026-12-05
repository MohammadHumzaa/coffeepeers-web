import { createVerify, generateKeyPairSync } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { AdapterConfigError, getWaitlistAdapter, type WaitlistEntry } from "@/lib/waitlist/adapters";
import { buildServiceAccountJwt, createSheetsAdapter, normalizePrivateKey } from "@/lib/waitlist/adapters/sheets";
import { createWebhookAdapter } from "@/lib/waitlist/adapters/webhook";

const entry: WaitlistEntry = {
  timestamp: "2026-10-10T12:00:00.000Z",
  name: "Sana Khan",
  email: "sana@example.com",
  source: "hero",
  page: "/",
  userAgent: "vitest",
  country: "Pakistan",
  city: "Karachi",
};

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

describe("getWaitlistAdapter", () => {
  it("picks console by default", () => {
    expect(getWaitlistAdapter({}).id).toBe("console");
    expect(getWaitlistAdapter({ WAITLIST_PROVIDER: " Console " }).id).toBe("console");
  });

  it("refuses sheets and webhook without their settings", () => {
    expect(() => getWaitlistAdapter({ WAITLIST_PROVIDER: "sheets" })).toThrow(AdapterConfigError);
    expect(() => getWaitlistAdapter({ WAITLIST_PROVIDER: "webhook" })).toThrow(AdapterConfigError);
    expect(() => getWaitlistAdapter({ WAITLIST_PROVIDER: "webhook", WAITLIST_WEBHOOK_URL: "http://insecure" })).toThrow(
      /https/,
    );
  });

  it("rejects unknown providers", () => {
    expect(() => getWaitlistAdapter({ WAITLIST_PROVIDER: "csv" })).toThrow(/Unknown/);
  });
});

describe("webhook adapter", () => {
  const env = { WAITLIST_WEBHOOK_URL: "https://script.google.com/macros/s/abc/exec", WAITLIST_WEBHOOK_SECRET: "s3cret" };

  it("refuses to start without a shared secret", () => {
    expect(() => createWebhookAdapter({ WAITLIST_WEBHOOK_URL: env.WAITLIST_WEBHOOK_URL })).toThrow(
      /WAITLIST_WEBHOOK_SECRET/,
    );
    expect(() => createWebhookAdapter({ ...env, WAITLIST_WEBHOOK_SECRET: "  " })).toThrow(AdapterConfigError);
  });

  it("posts the entry as JSON with the shared secret, country and city after the first six fields", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    await createWebhookAdapter(env, fetchImpl).save(entry);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://script.google.com/macros/s/abc/exec");
    const sent = JSON.parse(init.body);
    expect(sent).toEqual({ secret: "s3cret", entry });
    expect(Object.keys(sent.entry)).toEqual(["timestamp", "name", "email", "source", "page", "userAgent", "country", "city"]);
  });

  it("sends empty strings when country and city weren't given", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    await createWebhookAdapter(env, fetchImpl).save({ ...entry, country: "", city: "" });
    const sent = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(sent.entry.country).toBe("");
    expect(sent.entry.city).toBe("");
  });

  it("treats a duplicate email as success", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(Response.json({ ok: true, duplicate: true }));
    await expect(createWebhookAdapter(env, fetchImpl).save(entry)).resolves.toBeUndefined();
  });

  it("throws when the script answers 200 with ok: false", async () => {
    const adapter = createWebhookAdapter(env, vi.fn().mockResolvedValue(Response.json({ ok: false, error: "forbidden" })));
    await expect(adapter.save(entry)).rejects.toThrow(/forbidden/);
  });

  it("throws when the reply isn't JSON (e.g. a Google sign-in page)", async () => {
    const adapter = createWebhookAdapter(env, vi.fn().mockResolvedValue(new Response("<html>Sign in</html>")));
    await expect(adapter.save(entry)).rejects.toThrow(/no JSON reply/);
  });

  it("throws on a non-2xx response", async () => {
    const adapter = createWebhookAdapter(env, vi.fn().mockResolvedValue(new Response("no", { status: 500 })));
    await expect(adapter.save(entry)).rejects.toThrow(/500/);
  });
});

describe("sheets adapter (skeleton)", () => {
  it("signs a verifiable service-account JWT", () => {
    const jwt = buildServiceAccountJwt("bot@project.iam.gserviceaccount.com", privateKey, 1_700_000_000);
    const [header, claims, signature] = jwt.split(".");
    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${header}.${claims}`);
    expect(verifier.verify(publicKey, Buffer.from(signature, "base64url"))).toBe(true);
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toMatchObject({
      iss: "bot@project.iam.gserviceaccount.com",
      scope: "https://www.googleapis.com/auth/spreadsheets",
      exp: 1_700_003_600,
    });
  });

  it("turns escaped newlines in the env key into real ones", () => {
    expect(normalizePrivateKey("-----BEGIN-----\\nabc\\n-----END-----\\n")).toBe("-----BEGIN-----\nabc\n-----END-----");
  });

  it("gets a token, then appends one RAW row (token reused)", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ access_token: "tok", expires_in: 3600 }))
      .mockResolvedValue(Response.json({}));
    const adapter = createSheetsAdapter(
      {
        GOOGLE_SHEETS_ID: "sheet123",
        GOOGLE_SERVICE_ACCOUNT_EMAIL: "bot@project.iam.gserviceaccount.com",
        GOOGLE_PRIVATE_KEY: privateKey.replace(/\n/g, "\\n"),
      },
      fetchImpl,
    );
    await adapter.save(entry);
    await adapter.save(entry);

    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(fetchImpl.mock.calls[0][0]).toBe("https://oauth2.googleapis.com/token");
    const [appendUrl, appendInit] = fetchImpl.mock.calls[1];
    expect(appendUrl).toContain("/spreadsheets/sheet123/values/Waitlist!A%3AH:append");
    expect(appendUrl).toContain("valueInputOption=RAW");
    expect(appendInit.headers.Authorization).toBe("Bearer tok");
    expect(JSON.parse(appendInit.body).values).toEqual([
      ["2026-10-10T12:00:00.000Z", "Sana Khan", "sana@example.com", "hero", "/", "vitest", "Pakistan", "Karachi"],
    ]);
  });

  it("names every missing variable", () => {
    expect(() => createSheetsAdapter({ GOOGLE_SHEETS_ID: "x" })).toThrow(
      "Missing GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY",
    );
  });
});
