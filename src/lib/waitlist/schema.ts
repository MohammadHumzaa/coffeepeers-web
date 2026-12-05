import { z } from "zod";
import { waitlist } from "@/content/site";

/** Where a "Get the app" button lives. Stored with each sign-up. */
export const waitlistSources = [
  "header",
  "menu",
  "hero",
  "hosts",
  "coming-soon",
  "pricing",
  "final-cta",
] as const;
export type WaitlistSource = (typeof waitlistSources)[number];

export const NAME_MIN = 2;
export const NAME_MAX = 60;
export const EMAIL_MAX = 254;
export const COUNTRY_MAX = 60;
export const CITY_MAX = 80;

/** The fields a person fills in. Shared by the form and the API. */
export const waitlistFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(NAME_MIN, waitlist.errors.nameShort)
    .max(NAME_MAX, waitlist.errors.nameLong),
  email: z
    .string()
    .trim()
    .max(EMAIL_MAX, waitlist.errors.email)
    .pipe(z.email(waitlist.errors.email))
    .transform((value) => value.toLowerCase()),
  // Not required. Missing or blank becomes "", so every stored row has both columns.
  country: z.string().trim().max(COUNTRY_MAX, waitlist.errors.countryLong).optional().default(""),
  city: z.string().trim().max(CITY_MAX, waitlist.errors.cityLong).optional().default(""),
});

/** The full request body the API accepts. */
export const waitlistRequestSchema = waitlistFieldsSchema.extend({
  source: z.enum(waitlistSources).catch("hero"),
  page: z.string().trim().max(200).catch("/").default("/"),
});

export type WaitlistFields = z.input<typeof waitlistFieldsSchema>;
export type WaitlistRequest = z.output<typeof waitlistRequestSchema>;
export type FieldErrors = Partial<Record<keyof WaitlistFields, string>>;

const FIELD_KEYS = ["name", "email", "country", "city"] as const;

/** First error message per field, in a shape the form can render. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = FIELD_KEYS.find((k) => k === issue.path[0]);
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
