import { AdapterConfigError, type WaitlistAdapter, type WaitlistEntry } from "./types";

export type WebhookEnv = {
  WAITLIST_WEBHOOK_URL?: string;
  WAITLIST_WEBHOOK_SECRET?: string;
};

/**
 * Posts each sign-up as JSON to a Google Apps Script web app that checks the shared
 * secret and appends a row (see docs/GOOGLE_SHEETS_SETUP.md). This is the production
 * provider: set WAITLIST_PROVIDER=webhook.
 *
 * The secret goes in the body because Apps Script's doPost can't read request headers.
 */
export function createWebhookAdapter(env: WebhookEnv, fetchImpl: typeof fetch = fetch): WaitlistAdapter {
  const url = env.WAITLIST_WEBHOOK_URL?.trim();
  const secret = env.WAITLIST_WEBHOOK_SECRET?.trim();
  if (!url) throw new AdapterConfigError("WAITLIST_WEBHOOK_URL is not set");
  if (!/^https:\/\//.test(url)) throw new AdapterConfigError("WAITLIST_WEBHOOK_URL must use https");
  if (!secret) throw new AdapterConfigError("WAITLIST_WEBHOOK_SECRET is not set");

  return {
    id: "webhook",
    async save(entry: WaitlistEntry) {
      const res = await fetchImpl(url, {
        method: "POST",
        // text/plain keeps Apps Script from needing a CORS preflight; the body is JSON.
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ secret, entry }),
        redirect: "follow",
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      // Apps Script answers 200 even when it rejects a request, and a misconfigured
      // deployment answers 200 with an HTML sign-in page, so only { ok: true } counts.
      const body = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (body?.ok !== true) throw new Error(`Webhook rejected the entry: ${body?.error ?? "no JSON reply"}`);
    },
  };
}
