/**
 * All copy on the site lives in this file.
 * Rules: short headings (about 6 words), one short line (about 15 words),
 * no em or en dashes, no testimonials, ratings, user counts or logos.
 * Membership numbers come from src/config/membership.ts, the contact email from src/config/contact.ts.
 */
import { maxGroupSize, membership } from "@/config/membership";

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
  lead: "Start free. Upgrade when you're ready to meet.",
  plans: [
    {
      name: membership.plans[0].name,
      price: membership.plans[0].price,
      period: membership.plans[0].period,
      items: [
        "Browse discussions",
        "Set up your profile",
        "View discussion details",
        "Send join requests",
        `Post up to ${membership.plans[0].postsPerMonth} meetups a month`,
      ],
    },
    {
      name: membership.plans[1].name,
      price: membership.plans[1].price,
      period: membership.plans[1].period,
      badge: "Most popular",
      items: [
        "Everything in Free",
        "Confirm your place at a table",
        `Post up to ${membership.plans[1].postsPerMonth} meetups a month`,
        `Join up to ${membership.plans[1].joinsPerMonth} meetups a month`,
        "Group chat with your table",
      ],
    },
    {
      name: membership.plans[2].name,
      price: membership.plans[2].price,
      period: membership.plans[2].period,
      items: [
        "Everything in Plus",
        `Post up to ${membership.plans[2].postsPerMonth} meetups a month`,
        `Join up to ${membership.plans[2].joinsPerMonth} meetups a month`,
        "Group chat with your table",
      ],
    },
  ],
  note: "Every paid plan covers hosting and joining.",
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
      a: `Browsing and requesting are free. Free lets you post ${membership.plans[0].postsPerMonth} meetups a month. Plus is ${membership.plans[1].price} a month: post ${membership.plans[1].postsPerMonth} meetups and join ${membership.plans[1].joinsPerMonth}. Pro is ${membership.plans[2].price} a month: post ${membership.plans[2].postsPerMonth} meetups and join ${membership.plans[2].joinsPerMonth}. Paid plans include group chat.`,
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
    { label: "Child safety", href: "/child-safety" },
    { label: "Delete account", href: "/delete-account" },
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
 * Legal pages: the app's own Privacy Policy and Terms and Conditions,
 * ported verbatim from src/data/legal.ts in the Android app.
 * A section body is a list of paragraphs, rendered one <p> each.
 */
export const legal = {
  updated: "Last updated: 12 December 2026",
  privacy: {
    title: "Privacy Policy",
    lead: "This policy explains what CoffeePeers collects, why we collect it, and what you can do about it. CoffeePeers is a networking app for founders in Karachi, Islamabad and Lahore. Members meet in person at small coffee shop meetups. Please read this policy before you use the app.",
    sections: [
      {
        heading: "1. Who we are",
        body: ["CoffeePeers is run by the CoffeePeers team in Karachi. You can contact us at coffeepeers@gmail.com. Our waitlist is at www.coffeepeers.com. This policy applies to the CoffeePeers app only."],
      },
      {
        heading: "2. What we collect when you sign up",
        body: ["When you create an account, we collect your email address and your password. Your password is stored securely by Firebase Authentication. We cannot see your password, and we never ask you for it.", "We send a verification link to your email address. You must tap the link to prove the address is yours. Until you verify it, you cannot use the app.", "If you sign in with Google or Apple, we receive the name and email address that you choose to share with us. We do not receive your Google password or your Apple password."],
      },
      {
        heading: "3. Your profile",
        body: ["When you finish setup, we collect your name, your date of birth, your city, your role, your business details, your bio, your website and LinkedIn links, and your interests. You also choose a profile photo.", "Your date of birth is private. It is never shown to other members. Your email address is private too. It is never shown to other members.", "Other members can see your name, your city, your role, your business, your bio, your interests and your photo. That is your public profile. Only add information that you are happy for other members to see."],
      },
      {
        heading: "4. Your businesses",
        body: ["You can add the businesses you run or work at, with a business name, a website and a LinkedIn link. The business details you add are shown on your public profile.", "Keep your business details honest and up to date. Do not add private contact details for someone else."],
      },
      {
        heading: "5. Meetups",
        body: ["When you post a meetup, we collect its title, description, city, cafe location link, date and time, duration, guest count and topics. The meetup is shown in the feed for its city so other members can find it.", "When you ask to join a meetup, the host can see your name, your public profile and your answer to the host question. The host can accept or decline your request. The host does not have to give a reason.", "If the host accepts you, you join the group chat for that meetup. If you cancel or leave, the host and the other guests are told."],
      },
      {
        heading: "6. Group chats",
        body: ["Each meetup has one group chat. Only the host and the accepted guests can read it. Your messages are stored so members can read them later.", "You can delete your own messages. The host can delete any message in the group and can remove a guest from the meetup. If you are removed, you can no longer read the group chat.", "We show when you are typing and when you were last online to the other members of your group chats only. Other members outside the group cannot see this."],
      },
      {
        heading: "7. Notifications and push notifications",
        body: ["We send notifications inside the app when something happens. For example, you get a notification when a host accepts your request, when someone sends a message in your group chat, or when a meetup is cancelled.", "We also send push notifications to your phone using Firebase Cloud Messaging and our push service on Render. To do that, we store a push token for your device. The push service only receives what it needs to deliver the notification, such as the message text and the group name.", "We also set local reminders on your phone 15 minutes before a meetup starts and at the start time. These reminders are set on your phone only.", "You can turn notifications off in your phone settings or in the app. If you turn them off, you will still see notifications inside the app when you open it, but you will not get alerts on your phone."],
      },
      {
        heading: "8. Photos",
        body: ["Your profile photo is stored in Cloudinary. Other members can see it on your profile and next to your messages.", "If you change or remove your photo, the old photo is removed from your profile. Do not upload a photo of someone else. Do not upload a photo that breaks the law or that you do not have the right to share."],
      },
      {
        heading: "9. Location and city",
        body: ["You pick your city from a list. We do not track your live location. We do not ask for your home address.", "The only location in a meetup is the cafe location link that the host pastes in, for example a Google Maps link. That link is shown to members who can see the meetup."],
      },
      {
        heading: "10. Interests",
        body: ["You pick interests so we can show you meetups that match. Your interests are shown on your public profile. You can change them at any time in your profile."],
      },
      {
        heading: "11. Membership and payments",
        body: ["Membership costs $3.99 or $7.99 per month, depending on the plan you choose. A free plan is also available.", "RevenueCat handles your subscription. The payment is taken through Google Play or the Apple App Store. We do not see or store your card number.", "If you cancel your membership, you keep it until the end of the month you paid for. Refunds follow the rules of the store you paid through."],
      },
      {
        heading: "12. How we store your information",
        body: ["Your account, profile, meetups, chats and notifications are stored in Firebase and Firestore. Your photos are stored in Cloudinary. Your password is handled by Firebase Authentication. Your push token is stored so we can send you push notifications.", "We keep your information while your account is active. We take reasonable steps to keep it safe, but no service is fully secure. Keep your password secret and tell us at once if you think someone else has it."],
      },
      {
        heading: "13. Who can see what",
        body: ["Other members can see your public profile, your meetups and your messages in group chats you have joined. Other members cannot see your email address, your date of birth or your password.", "Hosts can see the answers of people who ask to join their meetup. Group members can see each other in the group chat.", "We do not sell your personal information to anyone. We do not share it with advertisers. We share it only with the services that run the app, such as Firebase and Cloudinary for storage and RevenueCat for payments."],
      },
      {
        heading: "14. How long we keep your information",
        body: ["We keep your information while your account is active.", "You can delete your account at any time in the app. Open Settings and tap Delete account. You can also ask us by email at coffeepeers@gmail.com and we will delete your account for you.", "Deleting your account deletes your profile, your photo, your personal details, your meetups, your join requests, your chat messages and your notifications. Mentions of you in other members messages are changed to show a deleted user.", "Deleting your account does not cancel a paid subscription. Cancel it in Google Play or the Apple App Store so you are not charged again.", "We may keep a small record where the law or the safety of members requires it. For example, a report about abuse may be kept after an account is deleted."],
      },
      {
        heading: "15. Your choices",
        body: ["You can edit your profile at any time. You can change or remove your photo. You can leave a meetup. You can delete your own chat messages. You can mute a group chat. You can turn push notifications off.", "You can report a member or a meetup that breaks our rules. You can sign out at any time."],
      },
      {
        heading: "16. Permissions",
        body: ["The app asks for permission to send you notifications and to access your photos and camera when you pick a photo.", "If you say no, you can still use the app. You will not get push notifications, and you will not be able to upload a photo until you allow access in your phone settings."],
      },
      {
        heading: "17. Children",
        body: ["CoffeePeers is for adults aged 18 and over. We do not knowingly collect information from anyone under 18. If you are under 18, do not use the app.", "If you think a child has created an account, email us at coffeepeers@gmail.com and we will close it."],
      },
      {
        heading: "18. Changes to this policy",
        body: ["We may change this policy when the app changes. If we make a big change, we will tell you in the app or by email before it takes effect.", "If you keep using the app after a change, it means you accept the new policy."],
      },
      {
        heading: "19. Contact us",
        body: ["If you have a question about this policy or about your information, email us at coffeepeers@gmail.com. We will answer as soon as we can."],
      },
    ],
  },
  terms: {
    title: "Terms and Conditions",
    lead: "These terms are the rules for using CoffeePeers. By creating an account or by using the app, you agree to these terms. If you do not agree, do not use the app. Please read them before you sign up.",
    sections: [
      {
        heading: "1. What CoffeePeers is",
        body: ["CoffeePeers is a networking app for founders. Members post small meetups at coffee shops and meet in person. A meetup usually has 5 to 6 guest seats.", "The app is in prelaunch, so features may change while we build it."],
      },
      {
        heading: "2. Who can use the app",
        body: ["You must be 18 or older. You must give accurate information when you sign up. You may have one account only.", "You must not create an account for someone else. You must not use the app if the law where you live stops you from doing so."],
      },
      {
        heading: "3. Your account and email verification",
        body: ["You sign up with an email address and a password. We send a verification link to your email address. You must verify your email before you can use the app.", "If you sign in with Google or Apple, you do not need email verification.", "Keep your password secret. You are responsible for what happens on your account. If you think someone else has your password, change it at once and tell us at coffeepeers@gmail.com."],
      },
      {
        heading: "4. Your profile",
        body: ["Your profile must be honest. Use your real name. Do not pretend to be someone else. Do not use a photo of someone else as your profile photo.", "Keep your city, role and business details up to date."],
      },
      {
        heading: "5. Meetups",
        body: ["When you post a meetup, give the true title, date, time and cafe location. You are the host, so you decide who joins. You can accept or decline a request. You do not need to give a reason.", "If you cancel a meetup, tell your guests as early as you can.", "Meetups happen in public coffee shops. Meet in a public place. Tell someone where you are going. CoffeePeers does not run the coffee shop and is not responsible for what happens there."],
      },
      {
        heading: "6. Joining a meetup",
        body: ["When you ask to join, answer the host question honestly. If the host accepts you, confirm your seat promptly.", "If you cannot come, withdraw as early as you can so another member can take the seat. Show up on time. Be polite to the host and to the other guests."],
      },
      {
        heading: "7. Group chats",
        body: ["Be respectful in group chats. Do not send spam. Do not harass or threaten anyone. Do not share hateful content. Do not share private information about another member.", "The host can remove you from the meetup and from the group chat. You can delete your own messages. The host can delete any message in the group."],
      },
      {
        heading: "8. Membership and payments",
        body: ["Membership costs $3.99 or $7.99 per month, depending on the plan you choose. A free plan is also available.", "RevenueCat handles your subscription. The payment is taken through Google Play or the Apple App Store. We do not take card payments ourselves.", "Your membership renews each month until you cancel it. You can cancel at any time. If you cancel, you keep your membership until the end of the month you paid for. Refunds follow the rules of the store you paid through."],
      },
      {
        heading: "9. What you must not do",
        body: ["Do not break the law. Do not harass, threaten or bully anyone. Do not post hateful content. Do not post sexual content about other people.", "Do not send spam. Do not advertise without permission. Do not scam or mislead anyone. Do not create fake accounts.", "Do not copy or scrape content from the app. Do not try to break into the app or into other accounts. Do not use the app to sell things that are illegal or unsafe."],
      },
      {
        heading: "10. Content you post",
        body: ["You own what you post. By posting it, you allow CoffeePeers to show it to other members in the app.", "You must have the right to post what you share. If you post something that breaks these terms, we can remove it."],
      },
      {
        heading: "11. Reports and removal",
        body: ["You can report a member, a meetup or a message that breaks these terms.", "We may warn you, suspend your account or close your account if you break these terms. We may do this without telling you first if the problem is serious. If your account is closed, you lose access to your meetups and group chats."],
      },
      {
        heading: "12. Our service",
        body: ["We work hard to keep the app running, but we do not promise that it will always be available. The app may be down for fixes or updates.", "We may change or remove features as the app grows. We may stop the service at any time, and we will tell you first if we can."],
      },
      {
        heading: "13. Our responsibility",
        body: ["CoffeePeers is a meeting place, not the organiser of your meeting in person. We are not responsible for what other members do or say, or for what happens at a meetup.", "We are not responsible for the coffee shop, the food or the drinks. If something goes wrong at a meetup, tell the host and tell us.", "Our responsibility to you is limited to the membership fees you paid us in the 12 months before the problem happened. If you paid nothing, our responsibility is limited to the price of one month of membership."],
      },
      {
        heading: "14. Ending your membership and deleting your account",
        body: ["You can cancel your membership at any time in Google Play or the Apple App Store. Cancelling stops the next payment. You keep your membership until the end of the month you paid for.", "You can delete your account at any time in the app. Open Settings and tap Delete account. You can also ask us by email at coffeepeers@gmail.com and we will delete your account for you.", "Deleting your account is permanent. Your profile, your photo, your personal details, your meetups, your join requests, your chat messages and your notifications are deleted.", "Deleting your account does not cancel a paid subscription. Cancel the subscription in the store first so you are not charged again."],
      },
      {
        heading: "15. Changes to these terms",
        body: ["We may change these terms when the app changes. If we make a big change, we will tell you in the app or by email before it takes effect.", "If you keep using the app after a change, it means you accept the new terms."],
      },
      {
        heading: "16. Contact us",
        body: ["If you have a question about these terms, email us at coffeepeers@gmail.com."],
      },
    ],
  },
  childSafety: {
    title: "Child Safety Standards",
    lead: "CoffeePeers is for adults aged 18 and over. We have zero tolerance for child sexual abuse and exploitation in the app.",
    updated: "Last updated: 7 December 2026",
    sections: [
      {
        heading: "1. Adults only",
        body: ["You must be 18 or older to create an account or use CoffeePeers. We do not knowingly allow anyone under 18 to use the app.", "If we learn that an account belongs to someone under 18, we will close that account."],
      },
      {
        heading: "2. Zero tolerance",
        body: ["Child sexual abuse and exploitation is strictly prohibited on CoffeePeers. This includes child sexual abuse material, grooming, sexual solicitation of a child, and any sexual content involving a person under 18.", "You must not post, send, request, store or share this content in a profile, a meetup or a group chat. You must not use CoffeePeers to contact a child for a sexual purpose."],
      },
      {
        heading: "3. Reporting",
        body: ["You can report a member, a meetup or a message in the app. You can also report a child safety concern by email at coffeepeers@gmail.com.", "Do not download, copy or forward suspected child sexual abuse material. Report it to us and, where needed, to your local law enforcement agency."],
      },
      {
        heading: "4. Our response",
        body: ["We review child safety reports as a priority. We remove content that breaks these standards and we suspend or close the accounts involved.", "Where the law requires it, we report child sexual abuse material and related account information to the relevant authorities, including the National Center for Missing and Exploited Children."],
      },
      {
        heading: "5. Contact",
        body: ["Our designated child safety contact is coffeepeers@gmail.com. Use this address for questions about these standards or about our child safety practices."],
      },
    ],
  },
  deleteAccount: {
    title: "Delete your account",
    lead: "You can delete your CoffeePeers account and your information at any time. Deleting your account is permanent and cannot be undone.",
    updated: "Last updated: 12 December 2026",
    sections: [
      {
        heading: "Delete in the app",
        body: ["Open the CoffeePeers app and sign in.", "Tap your profile, then open Settings.", "Tap Delete account, type DELETE to confirm, then tap Delete my account.", "You may be asked to sign in again first. This is a safety check so only you can delete your account."],
      },
      {
        heading: "Ask us by email",
        body: ["If you cannot open the app, email us at coffeepeers@gmail.com from the email address on your account and ask us to delete your account. We will confirm it is you and delete your account and your information."],
      },
      {
        heading: "What is deleted",
        body: ["Your profile and profile photo are deleted.", "Your personal details are deleted, including your email address, your date of birth, your preferences and your push notification tokens.", "Meetups you hosted are deleted, together with their group chats and join requests.", "Your join requests on other members meetups are deleted.", "Your chat messages are deleted. Mentions of you in other members messages are changed to show a deleted user.", "Your notifications and saved drafts are deleted."],
      },
      {
        heading: "What may be kept",
        body: ["We may keep a small record where the law or the safety of members requires it. For example, a report about abuse may be kept after an account is deleted so we can protect other members.", "Copies in backups are removed as backups are replaced."],
      },
      {
        heading: "Subscriptions",
        body: ["Deleting your account does not cancel a paid subscription. If you subscribe to CoffeePeers Plus or Pro, cancel it in Google Play or the Apple App Store first so you are not charged again. Cancelling stops the next payment and you keep your membership until the end of the month you paid for."],
      },
      {
        heading: "Contact",
        body: ["Questions about deleting your account can be sent to coffeepeers@gmail.com."],
      },
    ],
  },
  back: "Back to home",
} as const;
