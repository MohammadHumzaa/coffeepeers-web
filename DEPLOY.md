# Deploying to Vercel

## Waitlist: three environment variables

Sign-ups only reach the Google Sheet in production if these three are set. Without them the site falls back to the default `console` provider, which logs sign-ups and stores nothing.

In Vercel: **Project → Settings → Environment Variables → Add**. Add each one with **Environment: Production** only, so preview deployments don't write test sign-ups into the real sheet.

| Key | Value | Sensitive |
|---|---|---|
| `WAITLIST_PROVIDER` | `webhook` | No |
| `WAITLIST_WEBHOOK_URL` | The Apps Script **Web app URL**, ending in `/exec` (setup doc, step 4) | Yes |
| `WAITLIST_WEBHOOK_SECRET` | The same value as the `WAITLIST_SECRET` script property (setup doc, step 2) | Yes |

Copy the values from your `.env.local`. Paste them without quotes or trailing spaces.

> **Redeploy after adding or changing any of them.** Vercel only applies environment variables to new deployments; the one that's live keeps the old values. Go to **Deployments**, open the latest production deployment, click **⋯ → Redeploy**, or push a new commit.

The same applies when you rotate the secret: change the script property and `WAITLIST_WEBHOOK_SECRET` together, then redeploy. Sign-ups show "Try again" until both match.

### Check it after deploying

1. Submit the form on the live site with a test email.
2. You should see "You're on the list ✓" and a new row in the sheet (and an alert email if `NOTIFY_EMAIL` is set in the script).
3. Delete the test row.

If it fails, the reason is in **Vercel → Logs** (search for `[waitlist]`); the table under "Troubleshooting" in [docs/GOOGLE_SHEETS_SETUP.md](docs/GOOGLE_SHEETS_SETUP.md) maps each message to its cause.

## Site URL

The site's address is **https://coffeepeers.com** (no www; Vercel redirects www to it). It's set in one place, `url` in `src/content/site.ts`, and used for metadataBase, canonical links, Open Graph/Twitter, `sitemap.xml` and `robots.txt`. No environment variable overrides it: `NEXT_PUBLIC_SITE_URL` is no longer read, so you can delete it from Vercel if it's still there.

## Other settings

| Key | When | Note |
|---|---|---|
| `WAITLIST_RATE_LIMIT` | Optional | Sign-ups per IP per 10 minutes, default 5. |

The rate limit is kept in memory per server instance. On Vercel each function instance has its own count, so it slows bots down but isn't a hard limit; the honeypot and the duplicate check in the sheet cover the rest. Move it to a shared store (e.g. Upstash Redis) if spam becomes a problem.

## Build settings

Vercel detects Next.js automatically: build command `next build`, Node 20.9 or newer. Nothing else to configure.
