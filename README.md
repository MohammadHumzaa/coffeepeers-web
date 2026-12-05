# CoffeePeers website

Marketing site for CoffeePeers: small, topic-first café discussions for professionals. The app isn't live yet, so the site collects early access sign-ups.

Next.js 16 (App Router, TypeScript strict, Turbopack, Cache Components) · Tailwind CSS 4 · Radix Dialog · zod · sharp · Vitest · Playwright.

## Run it

Requires Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # optional; defaults work locally
npm run dev                  # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest: schema, rate limiter, honeypot, API route, adapters |
| `npm run test:e2e` | Playwright against a production build (builds and starts it on port 3200). First run: `npx playwright install chromium` |
| `npm run images` | Re-process brand marks, icons and photos (see below) |
| `npm run shots` | Full-page screenshots at 360 to 1920px into `.playwright-shots/`: `npm run shots -- http://localhost:3000 /` |

## Editing content

- **All copy** is in [`src/content/site.ts`](src/content/site.ts): nav, hero, sections, FAQ, the waitlist dialog, legal pages, 404 and photo alt text. House rules: short headings, one short line, no em or en dashes (an e2e test checks), no testimonials or user counts.
- **Membership numbers** (Free $0, Plus $3.99, Pro $7.99 a month; 2, 5 and 20 posts a month; 0, 3 and 15 joins a month; up to 5 guests so tables of 6) are in [`src/config/membership.ts`](src/config/membership.ts). The copy reads from it, so change a number there and every mention updates.
- **Legal pages** (`/privacy`, `/terms`) are the app's own Privacy Policy and Terms and Conditions, ported verbatim from `src/data/legal.ts` in the Android app, in `legal` in `site.ts`. Have both reviewed before launch.
- **Contact email** (`coffeepeers@gmail.com`) is `CONTACT_EMAIL` in [`src/config/contact.ts`](src/config/contact.ts), used on both legal pages, mailto links included.
- **Brand tokens** (colours, type scale, radii) are CSS variables and Tailwind theme values at the top of [`src/app/globals.css`](src/app/globals.css). They mirror `docs/DESIGN_TOKENS.md` in the Android app.

## Photos

1. Put the original JPG in `assets-raw/photos/<name>.jpg` (this folder is gitignored; the originals are listed in [CREDITS.md](CREDITS.md)).
2. Run `npm run images`. It writes `public/photos/<name>-{640,1200,1920,2400}.{avif,webp}`, strips metadata, and adds the size and a blur placeholder to `src/content/media.generated.json`.
3. Point a slot at it in `photos` in `site.ts` (name, alt text, `position` for the crop), and add the photo to `CREDITS.md`.

Only use Unsplash (not Unsplash+) or Pexels photos. Brand treatments (navy gradient, rounded corners, orange shapes) are CSS, so never edit the files themselves.

Quality is WebP 72 and AVIF 50 (sharp's AVIF scale runs higher than WebP's, and 50 looks about like WebP 72 at a smaller size). `src/components/photo.tsx` renders a `<picture>` with both formats using `getImageProps` from `next/image`, with a custom loader that maps each `srcset` width to the pre-sized files. The hero photo loads eagerly with `fetchPriority="high"`.

## Logo and icons

`npm run images` also builds, from `assets-raw/brand/` (copies of the Android project's files):

- `public/brand/mark-{80,128,256}.webp` for the logo tile
- `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`
- `src/assets/brand-mark-512.png` for the Open Graph image (`src/app/opengraph-image.tsx`, rendered by `next/og`)

The logo art has a baked `#131F2F` background, so it only appears on logoNavy surfaces (header, hero, footer, final CTA) or inside a rounded logoNavy tile (`<LogoTile>`).

## App screenshots

The site doesn't show app screenshots. It says "Coming soon on iOS and Android" instead (hero card + its own section). The screenshot pipeline and phone frame were removed in commit `3611d02`; restore them from git history if you want screenshots back after launch.

## Waitlist

Every "Get the app" button opens the same dialog (`src/components/waitlist/`), tagged with a `source` (`header`, `menu`, `hero`, `coming-soon`, `hosts`, `pricing`, `final-cta`). The dialog code (Radix + zod) only loads on the first hover, focus or tap of a button.

`POST /api/waitlist` ([route](src/app/api/waitlist/route.ts), logic in [`handler.ts`](src/lib/waitlist/handler.ts)):

1. JSON only, 4 KB max.
2. Rate limit per IP: `WAITLIST_RATE_LIMIT` per 10 minutes (default 5). In memory, so per server instance.
3. Honeypot field `website`: if filled, it answers `ok` and stores nothing.
4. zod validation (name 2 to 60 characters, valid email), the same schema as the form.
5. Saves through the adapter picked by `WAITLIST_PROVIDER`.

| Provider | Use | What it does |
|---|---|---|
| `console` (default) | Local development | Logs the entry in the server output, stores nothing |
| `webhook` | **Production** | POSTs the entry with a shared secret to a Google Apps Script web app, which checks the secret, skips duplicate emails, appends a row and can email you an alert |
| `sheets` | Alternative, skeleton | Appends a row via the Google Sheets API with a service account |

Set-up steps, including the ready-to-paste Apps Script: [docs/GOOGLE_SHEETS_SETUP.md](docs/GOOGLE_SHEETS_SETUP.md).

## Environment variables

See [`.env.example`](.env.example) for the full list. The site URL (`https://coffeepeers.com`) isn't an environment variable: it's `url` in `src/content/site.ts`, the one source for metadataBase, canonical links, Open Graph, the sitemap and robots.txt.

| Variable | Needed for | Notes |
|---|---|---|
| `WAITLIST_PROVIDER` | Waitlist | `console` locally (default), `webhook` in production, or `sheets` |
| `WAITLIST_RATE_LIMIT` | Waitlist | Per IP per 10 minutes, default 5 |
| `WAITLIST_WEBHOOK_URL`, `WAITLIST_WEBHOOK_SECRET` | `webhook` | Both required. The secret must match the Apps Script's `WAITLIST_SECRET` property |
| `GOOGLE_SHEETS_ID`, `GOOGLE_SHEETS_RANGE`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` | `sheets` | Alternative only |

Never commit `.env.local` or key files; `.env*` is gitignored except `.env.example`.

Production on Vercel: the exact variables to add, and the redeploy that's needed after changing them, are in [DEPLOY.md](DEPLOY.md).

## Project layout

```
src/
  app/            layout, page, privacy, terms, not-found, api/waitlist,
                  opengraph-image, twitter-image, sitemap, robots, icons
  components/     header, mobile menu, footer, photo, brand, decor, icons
    sections/     hero, how-it-works, features, coming-soon, hosts, pricing, faq, final-cta
    waitlist/     provider, Get the app button, dialog
  config/         membership.ts (pricing numbers), contact.ts (contact email)
  content/        site.ts (all copy), media.generated.json (from npm run images)
  lib/            media helpers, site URL, reveal
    waitlist/     schema, honeypot, rate limit, handler, adapters/
scripts/          process-images.mjs, shots.mjs
tests/            unit/ (Vitest), e2e/ (Playwright)
assets-raw/       brand/ (committed), photos/ (gitignored originals)
docs/             GOOGLE_SHEETS_SETUP.md
```

## Notes

- Light mode only, like the app.
- Motion: scroll reveals use one IntersectionObserver; with reduced motion everything is visible at once and transitions are off.
- With `cacheComponents` on, server components can't read the current time during prerender, so the footer year comes from `site.copyright` and the sitemap uses a fixed `lastModified`.
