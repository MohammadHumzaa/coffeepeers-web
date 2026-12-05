import { createConsoleAdapter } from "./console";
import { createSheetsAdapter, type SheetsEnv } from "./sheets";
import { AdapterConfigError, type WaitlistAdapter } from "./types";
import { createWebhookAdapter, type WebhookEnv } from "./webhook";

export type WaitlistEnv = SheetsEnv & WebhookEnv & { WAITLIST_PROVIDER?: string } & Record<string, string | undefined>;

/** Picks the storage adapter from WAITLIST_PROVIDER: console (default), sheets or webhook. */
export function getWaitlistAdapter(env: WaitlistEnv = process.env): WaitlistAdapter {
  const provider = (env.WAITLIST_PROVIDER ?? "console").trim().toLowerCase() || "console";
  switch (provider) {
    case "console":
      return createConsoleAdapter();
    case "sheets":
      return createSheetsAdapter(env);
    case "webhook":
      return createWebhookAdapter(env);
    default:
      throw new AdapterConfigError(`Unknown WAITLIST_PROVIDER "${provider}"`);
  }
}

export { AdapterConfigError };
export type { WaitlistAdapter, WaitlistEntry } from "./types";
