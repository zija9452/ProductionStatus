import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * Owner 2026-12-04 ("risk 0, koi reh na jaye"): every add, edit or delete of the app's rows must tell the staff
 * accounts it shows to (ringStaff / ringAllStaff, lib/realtime/staff-ring.ts), or their offline copies would miss it.
 * This reads every source file and fails for any `.insert(table)` / `.update(table)` / `.delete(table)` whose
 * function (or a function around it) does not ring. A new write without a ring fails the build here.
 */
const ROOT = path.resolve(__dirname, "../..");

/** Tables whose rows no staff page shows: sign-in bookkeeping, bell read marks, the device ledger, the Admin log. */
const NOT_SHOWN = new Set(["session", "account", "verification", "rateLimit", "notificationRead", "offlineOp", "adminLog"]);

function files(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files(p, out);
    else if (/\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

/** Every table name the schema exports (`export const x = pgTable(`). */
function tables(): Set<string> {
  const names = new Set<string>();
  for (const f of files(path.join(ROOT, "src/lib/db/schema"))) {
    for (const m of fs.readFileSync(f, "utf8").matchAll(/export const (\w+) = pgTable\(/g)) names.add(m[1]);
  }
  return names;
}

const isFn = (n: ts.Node): n is ts.FunctionLikeDeclaration =>
  ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) || ts.isMethodDeclaration(n);

/** Writes to shown tables with no ring in any function around them, as "file:line table". */
function unrung(): string[] {
  const tracked = [...tables()].filter((t) => !NOT_SHOWN.has(t));
  const misses: string[] = [];
  for (const f of files(path.join(ROOT, "src"))) {
    const text = fs.readFileSync(f, "utf8");
    if (!/\.(insert|update|delete)\(/.test(text)) continue;
    const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    // This file's own helpers that ring (Administration's `done()`): calling one rings too. Repeated until no new one.
    const ringing = new Set(["ringStaff", "ringAllStaff"]);
    const named: [string, ts.Node][] = [];
    const collect = (n: ts.Node) => {
      if (ts.isFunctionDeclaration(n) && n.name && n.body) named.push([n.name.text, n.body]);
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))) {
        named.push([n.name.text, n.initializer.body]);
      }
      ts.forEachChild(n, collect);
    };
    collect(sf);
    const callsRing = (body: string) => [...ringing].some((r) => new RegExp(`\\b${r}\\(`).test(body));
    for (let grew = true; grew;) {
      grew = false;
      for (const [name, body] of named) if (!ringing.has(name) && callsRing(body.getText(sf))) { ringing.add(name); grew = true; }
    }
    const visit = (n: ts.Node) => {
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && /^(insert|update|delete)$/.test(n.expression.name.text)
        && n.arguments.length === 1) {
        const a = n.arguments[0];
        const name = ts.isIdentifier(a) ? a.text : ts.isPropertyAccessExpression(a) ? a.name.text : null;
        // A table in a variable (`db().delete(table)`) counts too: anything written through db() or a transaction.
        const viaDb = /^(db\(\)|tx|t)$/.test(n.expression.expression.getText(sf));
        if (name && (tracked.includes(name) || (viaDb && !NOT_SHOWN.has(name)))) {
          let rung = false;
          for (let p: ts.Node | undefined = n.parent; p && !rung; p = p.parent) {
            // A ring, or a written reason why nobody's page changes ("staff-ring: none. <why>").
            if (isFn(p) && p.body && (callsRing(p.body.getText(sf)) || /staff-ring: none\. \S/.test(p.body.getText(sf)))) rung = true;
          }
          if (!rung) misses.push(`${path.relative(ROOT, f).replace(/\\/g, "/")}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1} ${name}`);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return misses;
}

describe("offline signals: every write rings the accounts it is for", () => {
  it("finds the schema's tables", () => {
    expect(tables().has("request")).toBe(true);
    expect(tables().has("shortfall")).toBe(true);
  });
  it("every add, edit and delete rings (ringStaff / ringAllStaff)", () => {
    expect(unrung()).toEqual([]);
  });
});
