/**
 * Every membership number shown on the site comes from here.
 * Mirrors core/policy/MembershipConfig.kt and MeetupConfig.kt in the Android app.
 */
export const membership = {
  /** Display price, without the period. */
  price: "$1.99",
  period: "month",
  /** Discussions a member can publish in a rolling 7 day window. */
  postsPerWeek: 3,
  /** Discussions a member can be confirmed into per billing month. */
  confirmedJoinsPerMonth: 50,
  /** Guests a host can accept, not counting the host. */
  maxGuests: 5,
} as const;

/** Largest possible table, host included. */
export const maxGroupSize = membership.maxGuests + 1;
