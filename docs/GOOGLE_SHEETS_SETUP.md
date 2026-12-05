# Sending sign-ups to Google Sheets

Sign-ups are stored through the adapter picked by `WAITLIST_PROVIDER`:

| Where | Setting | What happens |
|---|---|---|
| Local development | `WAITLIST_PROVIDER=console` (the default) | Each sign-up is printed in the server log. Nothing is stored. |
| **Production** | `WAITLIST_PROVIDER=webhook` | Each sign-up is sent to a Google Apps Script web app that appends a row to a Google Sheet. |

Every row has eight columns (A to H): **timestamp, name, email, source, page, user agent, country, city**. Country and city are optional in the form, so they are often empty.

The production setup below takes about 10 minutes and needs no Google Cloud project. An [alternative using the Sheets API](#alternative-google-sheets-api-with-a-service-account) is at the end.

> The script below is unit-tested (`tests/unit/apps-script.test.ts` runs it straight from this file against stand-ins for the Apps Script services), and the step 6 checks passed against a live deployment on 10 October 2026. Run step 6 again after any change.

## How it works

1. The website validates the sign-up, then POSTs `{ "secret": "...", "entry": { timestamp, name, email, source, page, userAgent } }` to the web app URL.
2. The script checks the secret. If it's missing or wrong, it stores nothing and replies `{ "ok": false, "error": "forbidden" }`.
3. If the email is already in the sheet, it skips it and replies `{ "ok": true, "duplicate": true }`. The person still sees "You're on the list", so the form never reveals who has signed up.
4. Otherwise it appends the row with `appendRow`. Any value starting with `=`, `+`, `-` or `@` gets a leading apostrophe (`safeCell`), so a name like `=HYPERLINK(...)` is stored as text and never run as a formula. Then it replies `{ "ok": true }`.
5. If you set a `NOTIFY_EMAIL` script property, it then emails you a short alert about the new sign-up. A failed alert never fails the sign-up.

The secret goes in the JSON body, not a header, because Apps Script's `doPost` can't read request headers. Apps Script always answers HTTP 200, so the website reads the JSON reply and only counts `{ "ok": true }` as success. Anything else, including a Google sign-in page from a deployment with the wrong access setting, shows the person "Try again" and is logged on the server.

## 1. Create the sheet

Create a Google Sheet, e.g. "CoffeePeers waitlist". That's all: on the first sign-up the script adds a `Waitlist` tab (if there isn't one) with a bold, frozen header row: `Timestamp`, `Name`, `Email`, `Source`, `Page`, `User agent`, `Country`, `City` (columns A to H).

If you already made the `Waitlist` tab by hand, keep it; the script only writes headers into an empty tab. **Existing sheet with six columns:** type `Country` in G1 and `City` in H1 yourself; the new script writes those two columns from now on.

## 2. Create a secret

Generate a long random string. You'll paste the same value in two places (the script and the website).

```bash
openssl rand -hex 32
```

## 3. Add the script

1. In the sheet, open **Extensions → Apps Script**.
2. Delete everything in `Code.gs`, paste the code below, and click **Save** (disk icon).

```javascript
/**
 * CoffeePeers waitlist web app.
 * Receives sign-ups from the website and appends one row per new email.
 * Script properties (Project Settings → Script properties):
 *   WAITLIST_SECRET  required, must match WAITLIST_WEBHOOK_SECRET on the website
 *   NOTIFY_EMAIL     optional, gets a short email for every new sign-up
 */

const SHEET_NAME = "Waitlist";
const HEADERS = ["Timestamp", "Name", "Email", "Source", "Page", "User agent", "Country", "City"];
const FIELDS = ["timestamp", "name", "email", "source", "page", "userAgent", "country", "city"];
const MAX = { timestamp: 40, name: 60, email: 254, source: 40, page: 200, userAgent: 300, country: 60, city: 80 };
const EMAIL_COLUMN = 3; // column C
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const expected = props.getProperty("WAITLIST_SECRET");
    if (!expected) return reply({ ok: false, error: "not_configured" });

    let body;
    try {
      body = JSON.parse((e && e.postData && e.postData.contents) || "");
    } catch (err) {
      return reply({ ok: false, error: "bad_json" });
    }

    if (!body || typeof body.secret !== "string" || !safeEqual(body.secret, expected)) {
      return reply({ ok: false, error: "forbidden" });
    }

    // Missing fields (e.g. country and city from an older site) become "".
    const entry = body.entry || {};
    const values = FIELDS.map(function (key) {
      const value = entry[key] == null ? "" : String(entry[key]);
      return value.replace(/[\r\n\t]+/g, " ").trim().slice(0, MAX[key]);
    });
    values[2] = values[2].toLowerCase();
    if (!values[0]) values[0] = new Date().toISOString();
    if (!values[1] || !EMAIL_PATTERN.test(values[2])) return reply({ ok: false, error: "bad_entry" });

    const spreadsheet = SpreadsheetApp.getActive();
    if (!spreadsheet) return reply({ ok: false, error: "sheet_missing" });

    // One request at a time, so two quick sign-ups with the same email can't both get in.
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getSheet(spreadsheet);
      if (hasEmail(sheet, values[2])) return reply({ ok: true, duplicate: true });
      sheet.appendRow(values.map(safeCell));
    } finally {
      lock.releaseLock();
    }

    notifyOwner(props.getProperty("NOTIFY_EMAIL"), values, spreadsheet.getUrl());
    return reply({ ok: true });
  } catch (err) {
    console.error(err); // visible under Executions in the Apps Script editor
    return reply({ ok: false, error: "server" });
  }
}

/** Opening the URL in a browser shows this instead of an error page. */
function doGet() {
  return reply({ ok: false, error: "method_not_allowed" });
}

/** The Waitlist tab, created with a bold, frozen header row if it doesn't exist yet. */
function getSheet(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** True if the email is already in column C (compares what the sheet shows, ignoring case). */
function hasEmail(sheet, email) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const shown = sheet.getRange(2, EMAIL_COLUMN, lastRow - 1, 1).getDisplayValues();
  for (let i = 0; i < shown.length; i++) {
    if (String(shown[i][0]).trim().toLowerCase() === email) return true;
  }
  return false;
}

/** A leading = + - @ would make Sheets run the cell as a formula; an apostrophe keeps it as text. */
function safeCell(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

/**
 * Optional alert to NOTIFY_EMAIL for each new sign-up (not for duplicates).
 * Plain text, sent from the Google account that owns the script. Never fails the
 * sign-up: the row is already saved. Gmail allows 100 emails a day (Workspace: 1,500).
 */
function notifyOwner(to, row, sheetUrl) {
  if (!to) return;
  try {
    if (MailApp.getRemainingDailyQuota() < 1) {
      console.warn("notify: daily email quota used up, skipped");
      return;
    }
    MailApp.sendEmail({
      to: to,
      subject: "New CoffeePeers sign-up: " + row[1],
      body: [
        "Name: " + row[1],
        "Email: " + row[2],
        "Country: " + (row[6] || "not given"),
        "City: " + (row[7] || "not given"),
        "Button: " + row[3],
        "Page: " + row[4],
        "Time (UTC): " + row[0],
        "",
        "Sheet: " + sheetUrl,
      ].join("\n"),
    });
  } catch (err) {
    console.error("notify failed", err);
  }
}

/** Run once from the editor after adding NOTIFY_EMAIL: authorizes email and sends a sample. */
function testNotify() {
  const to = PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL");
  if (!to) throw new Error("Set the NOTIFY_EMAIL script property first");
  notifyOwner(
    to,
    [new Date().toISOString(), "Test Person", "test@example.com", "hero", "/", "editor", "Pakistan", "Karachi"],
    SpreadsheetApp.getActive().getUrl(),
  );
}

/** Compares in constant time, so the reply time doesn't hint at the secret. */
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Every reply is logged (see Executions), then sent as JSON. The website only counts { ok: true }. */
function reply(obj) {
  console.log("reply " + JSON.stringify(obj));
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```

Then click **Project Settings** (gear icon) → **Script properties** → **Add script property** and add:

| Property | Value | |
|---|---|---|
| `WAITLIST_SECRET` | the secret from step 2 | Required |
| `NOTIFY_EMAIL` | the address that should get an email for each new sign-up | Optional |

Click **Save script properties**. Keeping these here, not in the code, means the code can be pasted unchanged and shared safely.

**If you set `NOTIFY_EMAIL`:** back in the editor, pick **`testNotify`** in the function dropdown and click **Run**. Google asks for permission to send email as you (approve it the same way as in step 4), and a sample alert arrives. The alert comes from the Google account that owns the script; Gmail allows 100 emails a day (Workspace 1,500), and when that runs out the script skips the alert and still saves the row.

## 4. Deploy as a web app

1. Back in the editor, click **Deploy → New deployment**.
2. Next to "Select type", click the gear icon and choose **Web app**.
3. Set:
   - **Description:** `waitlist v1`
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**
4. Click **Deploy**. Google asks you to authorize the script: choose your account, then **Advanced → Go to (project name) (unsafe) → Allow**. The warning appears because the script is yours and unverified; it only gets access to this spreadsheet.
5. Copy the **Web app URL**. It ends in `/exec`.

"Anyone" is required: the website calls the URL without a Google login. The secret is what keeps other callers out. "Execute as: Me" lets the script write to your sheet, which stays private.

## 5. Configure the website

Set these in your host's environment settings for production (or in `.env.local` to try it locally):

```bash
WAITLIST_PROVIDER=webhook
WAITLIST_WEBHOOK_URL=https://script.google.com/macros/s/<deployment id>/exec
WAITLIST_WEBHOOK_SECRET=<the secret from step 2>
```

The site refuses to save sign-ups (and logs why) if `WAITLIST_PROVIDER=webhook` is set without both the URL and the secret, or if the URL isn't `https`.

Redeploy or restart the site after changing them.

## 6. Test it

From a terminal, with the URL and secret filled in:

```bash
URL="https://script.google.com/macros/s/<deployment id>/exec"
SECRET="<the secret>"

# Should reply {"ok":true} and add a row
curl -sL -H "Content-Type: text/plain" \
  -d "{\"secret\":\"$SECRET\",\"entry\":{\"timestamp\":\"2026-01-01T00:00:00.000Z\",\"name\":\"Test\",\"email\":\"test@example.com\",\"source\":\"hero\",\"page\":\"/\",\"userAgent\":\"curl\",\"country\":\"Pakistan\",\"city\":\"Karachi\"}}" \
  "$URL"

# Same again: should reply {"ok":true,"duplicate":true} and add nothing
# With a wrong secret: should reply {"ok":false,"error":"forbidden"} and add nothing
```

Then submit a real sign-up on the live site and check the row. Delete the test rows afterwards.

## Changing the script later

Saving the code is not enough. Click **Deploy → Manage deployments → (pencil) Edit → Version: New version → Deploy**. The URL stays the same. Choosing **New deployment** instead creates a new URL, which you'd then have to update in `WAITLIST_WEBHOOK_URL`.

Upgrading from an earlier version of this script: paste the new code, save, run `testNotify` once if you set `NOTIFY_EMAIL` (this grants the email permission), then deploy a new version as above and repeat step 6.

**Adding Country and City (October 2026):** the site now sends `entry.country` and `entry.city`. Until you deploy this version, the old script simply ignores them (sign-ups keep working, without those two columns). To store them: add `Country` in G1 and `City` in H1, paste this script, and deploy a new version.

To rotate the secret, change the script property and `WAITLIST_WEBHOOK_SECRET` together. Sign-ups fail with "Try again" in between.

## Troubleshooting

| Server log says | Cause |
|---|---|
| `Webhook rejected the entry: forbidden` | The secret in the site's env doesn't match the `WAITLIST_SECRET` script property |
| `Webhook rejected the entry: not_configured` | The `WAITLIST_SECRET` script property isn't set |
| `Webhook rejected the entry: sheet_missing` | The script isn't attached to a sheet: create it from the sheet with **Extensions → Apps Script**, not from script.google.com |
| `Webhook rejected the entry: no JSON reply` | "Who has access" isn't **Anyone**, or the URL is wrong (Google sent a sign-in page) |
| `Webhook rejected the entry: server` | The script threw. See **Executions** in the Apps Script editor |
| Sign-ups work but no alert emails | `NOTIFY_EMAIL` not set, `testNotify` never run (no email permission), or the daily quota is used up. See **Executions** |
| `WAITLIST_WEBHOOK_SECRET is not set` | Env var missing on the host |

---

## Alternative: Google Sheets API with a service account

Use this instead of the web app if you'd rather not run a script and are fine setting up a Google Cloud project. Set `WAITLIST_PROVIDER=sheets`. It writes the same eight columns but does **not** skip duplicate emails. The adapter (`src/lib/waitlist/adapters/sheets.ts`) is a skeleton that hasn't been run against a live sheet.

1. Create the sheet as in [step 1](#1-create-the-sheet), and copy its ID from the URL: `https://docs.google.com/spreadsheets/d/<THIS PART>/edit`.
2. Go to <https://console.cloud.google.com/> and create a project (or pick one).
3. **APIs & Services → Library**: search for **Google Sheets API** and click **Enable**.
4. **APIs & Services → Credentials → Create credentials → Service account**. Give it a name like `coffeepeers-waitlist`. No roles are needed. Click **Done**.
5. Open the service account, go to **Keys → Add key → Create new key → JSON**. A `.json` file downloads. Keep it private and never commit it.
6. Share the sheet with the service account email (`…@….iam.gserviceaccount.com`) as **Editor**. Untick "Notify people".
7. Set:

   ```bash
   WAITLIST_PROVIDER=sheets
   GOOGLE_SHEETS_ID=<sheet id>
   GOOGLE_SHEETS_RANGE=Waitlist!A:H
   GOOGLE_SERVICE_ACCOUNT_EMAIL=<client_email from the JSON>
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
   ```

   `GOOGLE_PRIVATE_KEY` is the `private_key` value from the JSON, on one line, with the `\n` sequences kept as typed and wrapped in double quotes.

The adapter signs a short-lived JWT with the key, swaps it for an access token, then calls `spreadsheets.values.append` with `valueInputOption=RAW`. No extra npm package is needed.

---

## Before launch

- [ ] Sheet, script, script property and deployment set up as above.
- [ ] `WAITLIST_PROVIDER=webhook`, `WAITLIST_WEBHOOK_URL` and `WAITLIST_WEBHOOK_SECRET` set in production.
- [ ] The curl test in step 6 passes, and a sign-up from the live site lands in the sheet.
- [ ] The rate limiter is in memory, per server instance. On serverless or several instances, move it to a shared store (e.g. Upstash Redis) in `src/lib/waitlist/rate-limit.ts`.
- [ ] Only the people who need it can open the sheet: it holds names and emails.
