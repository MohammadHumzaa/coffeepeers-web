import type { WaitlistSource } from "../schema";

/** One sign-up, as stored by every adapter (and as one row in Google Sheets). */
export type WaitlistEntry = {
  /** ISO 8601, UTC. */
  timestamp: string;
  name: string;
  email: string;
  source: WaitlistSource;
  page: string;
  userAgent: string;
  /** "" when not given. */
  country: string;
  /** "" when not given. */
  city: string;
};

export interface WaitlistAdapter {
  readonly id: "console" | "sheets" | "webhook";
  save(entry: WaitlistEntry): Promise<void>;
}

/** Column order used by the Sheets and webhook adapters. */
export const ENTRY_COLUMNS = ["timestamp", "name", "email", "source", "page", "userAgent", "country", "city"] as const;

export const entryToRow = (entry: WaitlistEntry): string[] => ENTRY_COLUMNS.map((key) => entry[key]);

export class AdapterConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdapterConfigError";
  }
}
