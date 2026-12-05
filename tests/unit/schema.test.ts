import { describe, expect, it } from "vitest";
import { waitlist } from "@/content/site";
import { toFieldErrors, waitlistFieldsSchema, waitlistRequestSchema } from "@/lib/waitlist/schema";

describe("waitlistFieldsSchema", () => {
  it("accepts a valid name and email, trimming and lowercasing", () => {
    const result = waitlistFieldsSchema.parse({ name: "  Sana Khan ", email: " Sana@Example.COM " });
    expect(result).toEqual({ name: "Sana Khan", email: "sana@example.com", country: "", city: "" });
  });

  it.each([
    ["A", waitlist.errors.nameShort],
    ["  A  ", waitlist.errors.nameShort],
    ["x".repeat(61), waitlist.errors.nameLong],
  ])("rejects name %j", (name, message) => {
    const result = waitlistFieldsSchema.safeParse({ name, email: "a@b.co" });
    expect(result.success).toBe(false);
    if (!result.success) expect(toFieldErrors(result.error).name).toBe(message);
  });

  it("accepts names of exactly 2 and 60 characters", () => {
    expect(waitlistFieldsSchema.safeParse({ name: "Al", email: "a@b.co" }).success).toBe(true);
    expect(waitlistFieldsSchema.safeParse({ name: "x".repeat(60), email: "a@b.co" }).success).toBe(true);
  });

  it.each(["", "not-an-email", "a@b", "a b@c.com", `${"x".repeat(250)}@b.co`])("rejects email %j", (email) => {
    const result = waitlistFieldsSchema.safeParse({ name: "Sana", email });
    expect(result.success).toBe(false);
    if (!result.success) expect(toFieldErrors(result.error).email).toBe(waitlist.errors.email);
  });

  it("reports one message per field", () => {
    const result = waitlistFieldsSchema.safeParse({ name: "", email: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(toFieldErrors(result.error)).sort()).toEqual(["email", "name"]);
    }
  });
});

describe("country and city", () => {
  it("default to empty strings when missing", () => {
    expect(waitlistFieldsSchema.parse({ name: "Sana", email: "a@b.co" })).toMatchObject({ country: "", city: "" });
  });

  it("are trimmed, and blank becomes empty", () => {
    const result = waitlistFieldsSchema.parse({ name: "Sana", email: "a@b.co", country: "  Pakistan ", city: "   " });
    expect(result.country).toBe("Pakistan");
    expect(result.city).toBe("");
  });

  it("accept up to 60 and 80 characters", () => {
    expect(waitlistFieldsSchema.safeParse({ name: "Sana", email: "a@b.co", country: "c".repeat(60), city: "y".repeat(80) }).success).toBe(true);
  });

  it("reject longer values with a field error", () => {
    const result = waitlistFieldsSchema.safeParse({ name: "Sana", email: "a@b.co", country: "c".repeat(61), city: "y".repeat(81) });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(toFieldErrors(result.error)).toEqual({
        country: waitlist.errors.countryLong,
        city: waitlist.errors.cityLong,
      });
    }
  });
});

describe("waitlistRequestSchema", () => {
  it("keeps a known source and the page", () => {
    const result = waitlistRequestSchema.parse({ name: "Sana", email: "a@b.co", source: "pricing", page: "/" });
    expect(result.source).toBe("pricing");
    expect(result.page).toBe("/");
  });

  it("falls back for an unknown source and a missing page", () => {
    const result = waitlistRequestSchema.parse({ name: "Sana", email: "a@b.co", source: "<script>" });
    expect(result.source).toBe("hero");
    expect(result.page).toBe("/");
  });
});
