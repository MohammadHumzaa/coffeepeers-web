/**
 * Every membership number shown on the site comes from here.
 * Mirrors the subscription plans in the Android app
 * (src/data/purchases/plans.ts): limits reset every billing cycle.
 */
export const membership = {
  /** Guests a host can accept, not counting the host. */
  maxGuests: 5,
  /** Plans in display order. Limits are per billing month. */
  plans: [
    {
      name: "Free",
      /** Display price, without the period. */
      price: "$0",
      /** Display period, including the slash. Empty for Free. */
      period: "",
      /** Meetups the user may post per billing month. */
      postsPerMonth: 2,
      /** Meetups the user may join per billing month. */
      joinsPerMonth: 0,
      /** Group chat included while the plan is active. */
      chat: false,
    },
    {
      name: "Plus",
      price: "$3.99",
      period: "/month",
      postsPerMonth: 5,
      joinsPerMonth: 3,
      chat: true,
    },
    {
      name: "Pro",
      price: "$7.99",
      period: "/month",
      postsPerMonth: 20,
      joinsPerMonth: 15,
      chat: true,
    },
  ],
} as const;

/** Largest possible table, host included. */
export const maxGroupSize = membership.maxGuests + 1;
