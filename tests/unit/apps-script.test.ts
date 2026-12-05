import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Runs the Apps Script from docs/GOOGLE_SHEETS_SETUP.md (step 3) against in-memory
 * stand-ins for the Apps Script services, so the code people paste is the code tested.
 */
const doc = readFileSync(join(process.cwd(), "docs/GOOGLE_SHEETS_SETUP.md"), "utf8");
const script = doc.match(/## 3\. Add the script[\s\S]*?```javascript\n([\s\S]*?)```/)?.[1];

type Cell = string;
type Reply = { ok: boolean; error?: string; duplicate?: boolean };

/** Minimal Sheet: appendRow stores raw cells; getDisplayValues shows them like Sheets does. */
function makeSheet() {
  const rows: Cell[][] = [];
  const sheet = {
    rows,
    bold: false,
    frozen: 0,
    getLastRow: () => rows.length,
    appendRow: (values: Cell[]) => {
      rows.push([...values]);
      return sheet;
    },
    setFrozenRows: (n: number) => (sheet.frozen = n),
    getRange: (row: number, col: number, numRows: number, numCols: number) => ({
      setFontWeight: (w: string) => {
        sheet.bold = w === "bold";
      },
      // A leading apostrophe forces text and isn't shown.
      getDisplayValues: () =>
        rows.slice(row - 1, row - 1 + numRows).map((r) => r.slice(col - 1, col - 1 + numCols).map((c) => c.replace(/^'/, ""))),
    }),
  };
  return sheet;
}

function load(props: Record<string, string>, opts: { tab?: boolean; mailFails?: boolean } = {}) {
  let sheet: ReturnType<typeof makeSheet> | null = opts.tab === false ? null : makeSheet();
  const sent: { to: string; subject: string; body: string }[] = [];
  const env = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => props[k] ?? null }) },
    SpreadsheetApp: {
      getActive: () => ({
        getSheetByName: () => sheet,
        insertSheet: () => (sheet = makeSheet()),
        getUrl: () => "https://docs.google.com/spreadsheets/d/test/edit",
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (text: string) => ({ setMimeType: () => ({ text }) }),
    },
    MailApp: {
      getRemainingDailyQuota: () => 100,
      sendEmail: (m: { to: string; subject: string; body: string }) => {
        if (opts.mailFails) throw new Error("mail down");
        sent.push(m);
      },
    },
    console: { error: vi.fn(), warn: vi.fn(), log: vi.fn() },
  };
  const factory = new Function(...Object.keys(env), `${script}\nreturn { doPost, doGet };`);
  const api = factory(...Object.values(env)) as {
    doPost: (e: unknown) => { text: string };
    doGet: () => { text: string };
  };
  const post = (body: unknown): Reply =>
    JSON.parse(api.doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body) } }).text);
  return { post, doGet: () => JSON.parse(api.doGet().text) as Reply, sheet: () => sheet!, sent, env };
}

const SECRET = "s".repeat(64);
const entry = {
  timestamp: "2026-10-10T12:00:00.000Z",
  name: "Sana Khan",
  email: "Sana@Example.com",
  source: "hero",
  page: "/",
  userAgent: "test",
  country: "Pakistan",
  city: "Karachi",
};
const HEADERS = ["Timestamp", "Name", "Email", "Source", "Page", "User agent", "Country", "City"];

describe("Apps Script in GOOGLE_SHEETS_SETUP.md", () => {
  it("is present in the doc, with the eight fields", () => {
    expect(script).toContain("function doPost");
    expect(script).toContain('const FIELDS = ["timestamp", "name", "email", "source", "page", "userAgent", "country", "city"]');
  });

  describe("with the secret configured", () => {
    let s: ReturnType<typeof load>;
    beforeEach(() => {
      s = load({ WAITLIST_SECRET: SECRET });
    });

    it("appends one row with country and city in G and H, email lowercased", () => {
      expect(s.post({ secret: SECRET, entry })).toEqual({ ok: true });
      expect(s.sheet().rows[1]).toEqual([
        "2026-10-10T12:00:00.000Z",
        "Sana Khan",
        "sana@example.com",
        "hero",
        "/",
        "test",
        "Pakistan",
        "Karachi",
      ]);
    });

    it("stores blank country and city as empty cells (and missing ones from an older site)", () => {
      s.post({ secret: SECRET, entry: { ...entry, country: "", city: "  " } });
      s.post({ secret: SECRET, entry: { ...entry, email: "old@example.com", country: undefined, city: undefined } });
      expect(s.sheet().rows[1].slice(6)).toEqual(["", ""]);
      expect(s.sheet().rows[2]).toHaveLength(8);
      expect(s.sheet().rows[2].slice(6)).toEqual(["", ""]);
    });

    it("writes a bold, frozen eight-column header row into an empty tab", () => {
      s.post({ secret: SECRET, entry });
      expect(s.sheet().rows[0]).toEqual(HEADERS);
      expect(s.sheet().bold).toBe(true);
      expect(s.sheet().frozen).toBe(1);
    });

    it("skips a duplicate email, ignoring case", () => {
      s.post({ secret: SECRET, entry });
      expect(s.post({ secret: SECRET, entry: { ...entry, email: "SANA@example.COM" } })).toEqual({
        ok: true,
        duplicate: true,
      });
      expect(s.sheet().rows).toHaveLength(2);
    });

    it("keeps formula-like values as text with a leading apostrophe (safeCell)", () => {
      s.post({ secret: SECRET, entry: { ...entry, name: "=HYPERLINK(\"x\")", city: "+92 town", country: "@x" } });
      const row = s.sheet().rows[1];
      expect(row[1]).toBe("'=HYPERLINK(\"x\")");
      expect(row[6]).toBe("'@x");
      expect(row[7]).toBe("'+92 town");
    });

    it("still finds a duplicate whose email cell was stored with an apostrophe", () => {
      s.post({ secret: SECRET, entry: { ...entry, email: "-dash@example.com" } });
      expect(s.sheet().rows[1][2]).toBe("'-dash@example.com");
      expect(s.post({ secret: SECRET, entry: { ...entry, email: "-dash@example.com" } }).duplicate).toBe(true);
    });

    it.each([
      [{ secret: "wrong", entry }, "forbidden"],
      [{ entry }, "forbidden"],
      [{ secret: SECRET.slice(1) + "x", entry }, "forbidden"],
      ["not json", "bad_json"],
      [{ secret: SECRET, entry: { ...entry, email: "nope" } }, "bad_entry"],
      [{ secret: SECRET, entry: { ...entry, name: "  " } }, "bad_entry"],
    ])("rejects %j with %s and stores nothing", (body, error) => {
      expect(s.post(body)).toEqual({ ok: false, error });
      expect(s.sheet().rows).toHaveLength(0);
    });

    it("flattens line breaks and caps lengths, including city at 80 and country at 60", () => {
      s.post({ secret: SECRET, entry: { ...entry, name: "Sana\nKhan" + "x".repeat(100), country: "c".repeat(90), city: "y".repeat(120) } });
      const row = s.sheet().rows[1];
      expect(row[1]).not.toContain("\n");
      expect(row[1].length).toBe(60);
      expect(row[6].length).toBe(60);
      expect(row[7].length).toBe(80);
    });

    it("logs every reply", () => {
      s.post({ secret: "wrong", entry });
      expect(s.env.console.log).toHaveBeenCalledWith('reply {"ok":false,"error":"forbidden"}');
    });

    it("sends no alert without NOTIFY_EMAIL", () => {
      s.post({ secret: SECRET, entry });
      expect(s.sent).toHaveLength(0);
    });

    it("answers GET with JSON", () => {
      expect(s.doGet()).toEqual({ ok: false, error: "method_not_allowed" });
    });
  });

  it("creates the Waitlist tab if it's missing", () => {
    const s = load({ WAITLIST_SECRET: SECRET }, { tab: false });
    expect(s.post({ secret: SECRET, entry })).toEqual({ ok: true });
    expect(s.sheet().rows).toHaveLength(2);
  });

  it("refuses everything until WAITLIST_SECRET is set", () => {
    const s = load({});
    expect(s.post({ secret: "", entry })).toEqual({ ok: false, error: "not_configured" });
  });

  it("emails NOTIFY_EMAIL for new sign-ups only, with country and city", () => {
    const s = load({ WAITLIST_SECRET: SECRET, NOTIFY_EMAIL: "owner@example.com" });
    s.post({ secret: SECRET, entry });
    s.post({ secret: SECRET, entry });
    expect(s.sent).toHaveLength(1);
    expect(s.sent[0].to).toBe("owner@example.com");
    expect(s.sent[0].subject).toBe("New CoffeePeers sign-up: Sana Khan");
    expect(s.sent[0].body).toContain("Email: sana@example.com");
    expect(s.sent[0].body).toContain("Country: Pakistan");
    expect(s.sent[0].body).toContain("City: Karachi");
  });

  it("still saves the sign-up when the alert email fails", () => {
    const s = load({ WAITLIST_SECRET: SECRET, NOTIFY_EMAIL: "owner@example.com" }, { mailFails: true });
    expect(s.post({ secret: SECRET, entry })).toEqual({ ok: true });
    expect(s.sheet().rows).toHaveLength(2);
    expect(s.env.console.error).toHaveBeenCalled();
  });
});
