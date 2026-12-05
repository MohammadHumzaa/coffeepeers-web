/**
 * All copy on the site lives in this file.
 * Rules: short headings (about 6 words), one short line (about 15 words),
 * no em or en dashes, no testimonials, ratings, user counts or logos.
 * Membership numbers come from src/config/membership.ts, the contact email from src/config/contact.ts.
 */
import { CONTACT_EMAIL } from "@/config/contact";
import { maxGroupSize, membership } from "@/config/membership";

export const price = `${membership.price}/${membership.period}`;

export const site = {
  name: "CoffeePeers",
  tagline: "Small tables. Real conversations.",
  description: `Meet professionals who understand your work, in small café discussions of up to ${maxGroupSize} people. Coming soon to Android and iOS.`,
  /**
   * The live domain (no www; Vercel redirects www to it). The ONE source for metadataBase,
   * canonical URLs, Open Graph/Twitter, sitemap.xml and robots.txt, via src/lib/site-url.ts.
   */
  url: "https://coffeepeers.com",
  copyright: "© 2026 CoffeePeers",
  locale: "en_US",
} as const;

export const nav = {
  links: [
    { label: "How it works", href: "#how-it-works" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
  cta: "Get the app",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  skipLink: "Skip to content",
  homeLabel: "CoffeePeers home",
} as const;

export const hero = {
  eyebrow: "Professional discussions, in person",
  title: "Small tables. Real conversations.",
  lead: `Meet people who understand your work, over coffee, in groups of up to ${maxGroupSize}.`,
  primaryCta: "Get the app",
  secondaryCta: "How it works",
  availability: "Coming soon on iOS and Android",
  badge: { title: "Coming soon", text: "iOS and Android" },
} as const;

export const howItWorks = {
  id: "how-it-works",
  title: "How it works",
  lead: "Three steps from a topic to a table.",
  stepLabel: (n: number) => `Step ${n}: `,
  steps: [
    {
      icon: "search",
      title: "Find a discussion",
      text: "Browse focused topics hosted at cafés in your city.",
    },
    {
      icon: "send",
      title: "Request to join",
      text: "Tell the host a little about you. They pick the group.",
    },
    {
      icon: "coffee",
      title: "Meet at the café",
      text: "Say hello in the group chat, then talk in person.",
    },
  ],
} as const;

export const features = {
  id: "features",
  title: "Why CoffeePeers",
  lead: "Built for focused conversations, not small talk.",
  items: [
    {
      icon: "messages",
      title: "Topic first",
      text: "Every table starts with a clear subject.",
    },
    {
      icon: "userCheck",
      title: "The host picks the group",
      text: `Hosts review profiles and accept up to ${membership.maxGuests} guests.`,
    },
    {
      icon: "users",
      title: `Up to ${maxGroupSize} people`,
      text: "Small enough that everyone gets heard.",
    },
    {
      icon: "chat",
      title: "Group chat before you meet",
      text: "Break the ice with text and emoji first.",
    },
  ],
  /** Illustration of one table: a host, some accepted guests and open places. */
  /** Same seat row as the app: faces of taken seats, then "3 seats left · table of 6". */
  tableCard: {
    title: `Up to ${maxGroupSize} at a table`,
    /** Guests who already have a seat (initials avatars). */
    takenInitials: ["SK", "MN"],
    full: "Full",
    seats: (open: number) =>
      open === 0 ? `· table of ${maxGroupSize}` : `${open} ${open === 1 ? "seat" : "seats"} left · table of ${maxGroupSize}`,
    label: (open: number) =>
      `${open} of ${membership.maxGuests} guest ${open === 1 ? "seat" : "seats"} open, table of ${maxGroupSize}`,
  },
} as const;

export const tables = {
  title: "Real people, real tables",
  lead: "Founders, engineers, designers and marketers, trading notes over coffee.",
} as const;

export const comingSoon = {
  id: "coming-soon",
  title: "Coming soon on iOS and Android",
  lead: "Join the early access list and be first at the table.",
  platforms: [
    { name: "iOS", status: "Coming soon" },
    { name: "Android", status: "Coming soon" },
  ],
  cta: "Get the app",
} as const;

export const hosts = {
  title: "Host your own table",
  lead: "Pick a topic, a café and a time. You choose who joins.",
  bullets: [
    "Set the topic, café and time",
    "Review every join request",
    `Accept up to ${membership.maxGuests} guests`,
  ],
  cta: "Get the app",
} as const;

export const pricing = {
  id: "pricing",
  title: "Simple pricing",
  lead: "Start free. Become a member when you're ready to meet.",
  free: {
    name: "Free",
    price: "$0",
    period: "",
    items: [
      "Browse discussions",
      "Set up your profile",
      "View discussion details",
      "Send join requests",
    ],
  },
  member: {
    name: "Member",
    price: membership.price,
    period: `/${membership.period}`,
    badge: "Hosting and joining",
    items: [
      "Everything in Free",
      "Confirm your place at a table",
      `Host up to ${membership.postsPerWeek} discussions a week`,
      `Up to ${membership.confirmedJoinsPerMonth} confirmed joins a month`,
      "Group chat with your table",
    ],
  },
  note: "One membership covers hosting and joining.",
  cta: "Get the app",
} as const;

export const faq = {
  id: "faq",
  title: "Questions, answered",
  items: [
    {
      q: "Is it a dating app?",
      a: "No. CoffeePeers is for professional discussions in small groups, around a shared topic.",
    },
    {
      q: "Who can join?",
      a: "Any professional who wants a focused conversation. Hosts review each request before accepting.",
    },
    {
      q: "What does membership cost?",
      a: `Browsing and requesting are free. Membership is ${price} and covers hosting and joining.`,
    },
    {
      q: "Where does it happen?",
      a: "At a café in your city, chosen by the host. You see the place and time before you request.",
    },
    {
      q: "When does it launch?",
      a: "Soon, on Android and iOS. Join the list and we'll email you on launch day.",
    },
  ],
} as const;

export const finalCta = {
  title: "Save your seat at the table.",
  lead: "Get early access when CoffeePeers launches.",
  cta: "Get the app",
} as const;

export const footer = {
  tagline: "Small tables. Real conversations.",
  navLabel: "Footer",
  legal: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
} as const;

export const waitlist = {
  title: "Get early access",
  lead: "We'll email you when CoffeePeers launches.",
  nameLabel: "Name",
  namePlaceholder: "Your name",
  emailLabel: "Email",
  emailPlaceholder: "you@example.com",
  /** Labelled like Name and Email, and never marked "optional" (no asterisks either). */
  countryLabel: "Country",
  countryPlaceholder: "Select country",
  cityLabel: "City",
  cityPlaceholder: "Your city",
  submit: "Join the list",
  submitting: "Joining",
  privacyBefore: "We only use your email to tell you about the launch. ",
  privacyLink: "Privacy policy",
  successTitle: "You're on the list ✓",
  successLead: "Thanks. We'll email you when CoffeePeers launches.",
  close: "Close",
  closeLabel: "Close dialog",
  retry: "Try again",
  errors: {
    nameShort: "Please enter at least 2 characters.",
    nameLong: "Please keep your name under 60 characters.",
    email: "Please enter a valid email address.",
    countryLong: "Please keep the country under 60 characters.",
    cityLong: "Please keep the city under 80 characters.",
    generic: "Something went wrong. Please try again.",
    network: "We couldn't reach the server. Check your connection and try again.",
    rateLimited: "Too many attempts. Please wait a minute and try again.",
  },
  honeypotLabel: "Leave this field empty",
} as const;

/**
 * Country list for the waitlist (in this order, "Other" last) and the city suggestions
 * shown for each. City is free text; the suggestions are only a datalist.
 */
export const waitlistLocations = [
  { country: "Pakistan", cities: ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Peshawar", "Multan", "Hyderabad", "Quetta", "Sialkot"] },
  { country: "UAE", cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Al Ain", "Fujairah"] },
  { country: "Saudi Arabia", cities: ["Riyadh", "Jeddah", "Dammam", "Khobar", "Mecca", "Medina", "Dhahran"] },
  { country: "United Kingdom", cities: ["London", "Manchester", "Birmingham", "Leeds", "Glasgow", "Edinburgh", "Bristol", "Liverpool"] },
  { country: "Türkiye", cities: ["Istanbul", "Ankara", "Izmir", "Bursa", "Antalya"] },
  { country: "United States", cities: ["New York", "San Francisco", "Los Angeles", "Chicago", "Houston", "Austin", "Seattle", "Boston"] },
  { country: "Canada", cities: ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa", "Mississauga"] },
  { country: "Germany", cities: ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne", "Stuttgart"] },
  { country: "Other", cities: [] },
] as const;

/**
 * Stock photos. `name` matches assets-raw/photos/<name>.jpg.
 * `position` is the CSS object-position used when the photo is cropped.
 */
export const photos = {
  hero: {
    name: "group-cafe-table",
    alt: "Four colleagues talking around a café table with a laptop and coffee",
    position: "50% 40%",
  },
  features: {
    name: "colleagues-laptop",
    alt: "Two colleagues comparing notes over coffee and a laptop",
    position: "55% 50%",
  },
  tables: [
    { name: "outdoor-cafe-three", alt: "Three professionals talking at an outdoor café table", position: "62% 55%" },
    { name: "two-women-cafe", alt: "Two women in conversation at a long café table", position: "50% 55%" },
    { name: "cafe-pair-laptop", alt: "Two people discussing a project over coffee in a café", position: "45% 50%" },
  ],
  hosts: {
    name: "hijab-group-discussion",
    alt: "A small group of women discussing notes around a low café table",
    position: "50% 50%",
  },
  faq: {
    name: "notebook-coffee",
    alt: "",
    position: "50% 50%",
  },
} as const;

export const notFound = {
  title: "This table is empty.",
  lead: "The page you're looking for isn't here.",
  cta: "Back to home",
} as const;

/**
 * Legal pages: short and plain. Have them reviewed before launch.
 */
export const legal = {
  updated: "Last updated: 12 October 2026",
  privacy: {
    title: "Privacy policy",
    lead: "We only use your details to tell you when CoffeePeers launches, and where.",
    sections: [
      {
        heading: "What we collect",
        body: "Your name and email, when you join the early access list, and your country and city if you add them. We also note the time, the page and button you used, and your browser type.",
      },
      {
        heading: "Why",
        body: "To email you launch updates, and to see which cities to open first. Nothing else.",
      },
      {
        heading: "Where it's stored",
        body: "In a private Google Sheet that only the CoffeePeers team can open.",
      },
      {
        heading: "No selling, no sharing",
        body: "We never sell your details or share them with anyone.",
      },
      {
        heading: "Deleting your details",
        body: `Email ${CONTACT_EMAIL} from the address you signed up with, and we'll delete them.`,
      },
      {
        heading: "Cookies",
        body: "This website doesn't use tracking or advertising cookies.",
      },
    ],
  },
  terms: {
    title: "Terms of use",
    lead: "The basics for using this website.",
    draft: "Draft: these terms are a placeholder and will change before launch.",
    sections: [
      {
        heading: "This website",
        body: "It describes an app that hasn't launched yet. Features and prices may change.",
      },
      {
        heading: "Early access list",
        body: "Joining is free. It doesn't create an account or commit you to buy anything.",
      },
      {
        heading: "Content",
        body: "Text and logos belong to CoffeePeers. Photos are used under their own licenses.",
      },
      {
        heading: "Questions",
        body: `Email ${CONTACT_EMAIL}.`,
      },
    ],
  },
  back: "Back to home",
} as const;
