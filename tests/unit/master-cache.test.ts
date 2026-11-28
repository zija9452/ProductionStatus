import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MASTER_TABLES } from "@/lib/cache/master";

/**
 * Guards for the master-list cache (lib/cache/master.ts). A cached list shows old data to every user until its tag is
 * cleared, so these read the source: every write to a cached table must clear the tag, and no cached function may hold
 * per-user data or signed (expiring) file URLs.
 */
const SRC = join(__dirname, "../../src");
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : [];
});
const all = files(SRC).map((p) => ({ p: p.slice(SRC.length + 1).replaceAll("\\", "/"), s: readFileSync(p, "utf8") }));

const write = new RegExp(`\\.(insert|update|delete)\\((schema\\.)?(${MASTER_TABLES.join("|")})\\b`);

/** Top-level blocks of a file, each starting at an `export`. */
const blocks = (s: string) => s.split(/\n(?=export )/);

/** The body of each `"use cache..."` function: from the directive to the function's closing brace at column 0. */
const cachedBodies = (s: string) => [...s.matchAll(/["']use cache(?::\s*\w+)?["'];([\s\S]*?)\n\}/g)].map((m) => m[1]);

describe("master cache: writers clear the tag", () => {
  const writers = all.flatMap(({ p, s }) => blocks(s).filter((b) => write.test(b)).map((b) => ({ p, s, b })));

  it("finds the Admin and Shipment writers (the scan itself works)", () => {
    expect(writers.some((w) => w.p.endsWith("administration/actions.ts"))).toBe(true);
    expect(writers.some((w) => w.p.endsWith("shipment-actions.ts"))).toBe(true);
  });

  it("every action that writes a cached table clears MASTER_TAG", () => {
    const missing = writers.filter(({ s, b }) => {
      if (b.includes("updateTag(MASTER_TAG)")) return false;
      // Administration's actions end in done(), which clears the tag.
      const doneClears = /const done = [\s\S]*?updateTag\(MASTER_TAG\)/.test(s);
      return !(doneClears && /\bdone\(/.test(b));
    }).map(({ p, b }) => `${p}: ${b.slice(0, 80)}`);
    expect(missing).toEqual([]);
  });
});

describe("master cache: a failed Admin action still clears the tag", () => {
  const admin = readFileSync(join(SRC, "app/(staff)/app/administration/actions.ts"), "utf8");
  it("every Administration action is wrapped in act(), which clears MASTER_TAG on an error", () => {
    expect(admin).toMatch(/function act<[\s\S]*?catch \(e\) \{\s*updateTag\(MASTER_TAG\);\s*throw e;/);
    expect(admin).not.toMatch(/= safe\(/);
  });
});

describe("auth: sessions", () => {
  const auth = readFileSync(join(SRC, "lib/auth/auth.ts"), "utf8");
  it("a password reset signs out every device", () => expect(auth).toMatch(/revokeSessionsOnPasswordReset: true/));
  it("a login removes the user's expired sessions", () =>
    expect(auth).toMatch(/delete\(schema\.session\)\.where\(and\(eq\(schema\.session\.userId, owner\.id\), lt\(schema\.session\.expiresAt/));
});

describe("master cache: cached functions are safe to share", () => {
  const cached = all.flatMap(({ p, s }) => cachedBodies(s).map((b) => ({ p, b })));

  it("finds the cached lists", () => expect(cached.length).toBeGreaterThanOrEqual(7));

  it("each one is tagged (cacheMaster) so Admin's save clears it", () => {
    expect(cached.filter((c) => !c.b.includes("cacheMaster()")).map((c) => c.p)).toEqual([]);
  });

  it("none reads cookies, headers, the session or signed file URLs", () => {
    const bad = /\b(cookies|headers|getUser|requireStaff|requireAdmin|requireCustomer|docUrl|storageFor|signedUrl)\s*\(/;
    expect(cached.filter((c) => bad.test(c.b)).map((c) => c.p)).toEqual([]);
  });

  it("nothing changes a cached result in place (printListsFor copies the machines)", () => {
    const q = readFileSync(join(SRC, "lib/admin/queries.ts"), "utf8");
    expect(q).not.toMatch(/l\.machines\.push\(/);
  });
});
