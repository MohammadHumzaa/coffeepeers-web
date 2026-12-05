import type { WaitlistAdapter, WaitlistEntry } from "./types";

/** Default adapter: logs each sign-up on the server and keeps nothing. */
export function createConsoleAdapter(log: (line: string) => void = console.info): WaitlistAdapter {
  return {
    id: "console",
    async save(entry: WaitlistEntry) {
      log(`[waitlist] ${JSON.stringify(entry)}`);
    },
  };
}
