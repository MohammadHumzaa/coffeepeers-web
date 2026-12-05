/**
 * A field people never see (visually hidden, skipped by keyboard and screen readers)
 * but that form-filling bots tend to complete.
 */
export const HONEYPOT_FIELD = "website";

export function isHoneypotFilled(body: unknown): boolean {
  if (typeof body !== "object" || body === null) return false;
  const value = (body as Record<string, unknown>)[HONEYPOT_FIELD];
  return typeof value === "string" ? value.trim().length > 0 : value != null;
}
