import { describe, expect, it } from "vitest";
import { HONEYPOT_FIELD, isHoneypotFilled } from "@/lib/waitlist/honeypot";

describe("isHoneypotFilled", () => {
  it("is false when the field is missing or empty", () => {
    expect(isHoneypotFilled({ name: "Sana" })).toBe(false);
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "" })).toBe(false);
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "   " })).toBe(false);
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: null })).toBe(false);
  });

  it("is true when a bot fills it", () => {
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: "https://spam.example" })).toBe(true);
    expect(isHoneypotFilled({ [HONEYPOT_FIELD]: 1 })).toBe(true);
  });

  it("ignores non-object bodies", () => {
    expect(isHoneypotFilled(null)).toBe(false);
    expect(isHoneypotFilled("website=spam")).toBe(false);
  });
});
