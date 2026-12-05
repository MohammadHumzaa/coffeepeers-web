import { createSign } from "node:crypto";
import { AdapterConfigError, entryToRow, type WaitlistAdapter, type WaitlistEntry } from "./types";

export type SheetsEnv = {
  GOOGLE_SHEETS_ID?: string;
  GOOGLE_SHEETS_RANGE?: string;
  GOOGLE_SERVICE_ACCOUNT_EMAIL?: string;
  GOOGLE_PRIVATE_KEY?: string;
};

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/spreadsheets";

const base64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

/** Env files often store the key with literal "\n"; turn those back into newlines. */
export const normalizePrivateKey = (key: string) => key.replace(/\\n/g, "\n").trim();

/** A signed service-account JWT, exchanged for an access token. */
export function buildServiceAccountJwt(email: string, privateKey: string, nowSeconds: number): string {
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({ iss: email, scope: SCOPE, aud: TOKEN_URL, iat: nowSeconds, exp: nowSeconds + 3600 }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  return `${header}.${claims}.${base64url(signer.sign(privateKey))}`;
}

/**
 * Appends one row per sign-up (timestamp, name, email, source, page, user agent, country, city)
 * using a Google service account. No extra dependency: it signs the JWT itself.
 *
 * TODO(launch): SKELETON, not active and not yet run against a live sheet.
 * Follow docs/GOOGLE_SHEETS_SETUP.md (option A), set WAITLIST_PROVIDER=sheets,
 * then submit one test entry and confirm the row before relying on it.
 */
export function createSheetsAdapter(env: SheetsEnv, fetchImpl: typeof fetch = fetch): WaitlistAdapter {
  const sheetId = env.GOOGLE_SHEETS_ID?.trim();
  const email = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = env.GOOGLE_PRIVATE_KEY;
  const missing = [
    !sheetId && "GOOGLE_SHEETS_ID",
    !email && "GOOGLE_SERVICE_ACCOUNT_EMAIL",
    !rawKey && "GOOGLE_PRIVATE_KEY",
  ].filter(Boolean);
  if (missing.length > 0 || !sheetId || !email || !rawKey) {
    throw new AdapterConfigError(`Missing ${missing.join(", ")}`);
  }
  const privateKey = normalizePrivateKey(rawKey);
  const range = env.GOOGLE_SHEETS_RANGE?.trim() || "Waitlist!A:H";

  let cached: { token: string; expiresAt: number } | null = null;

  async function accessToken(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    if (cached && cached.expiresAt - 60 > now) return cached.token;
    const res = await fetchImpl(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: buildServiceAccountJwt(email!, privateKey, now),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Google token request failed (${res.status})`);
    const json = (await res.json()) as { access_token: string; expires_in: number };
    cached = { token: json.access_token, expiresAt: now + json.expires_in };
    return json.access_token;
  }

  return {
    id: "sheets",
    async save(entry: WaitlistEntry) {
      const token = await accessToken();
      const url =
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}` +
        `/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
      // RAW stores every value as plain text, so a name like "=HYPERLINK(...)" is never run as a formula.
      const res = await fetchImpl(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ values: [entryToRow(entry)] }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Google Sheets append failed (${res.status})`);
    },
  };
}
