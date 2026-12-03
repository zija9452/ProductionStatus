import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * Vercel's Node loads pdfmake (an external package) without require() of ES modules (2026-12-03: pdfmake 0.3.15 →
 * pdfkit 0.21 → fontkit 3, ES only, made every PDF report a blank 500 there). pdfmake and everything it requires must
 * load the old way.
 */
describe("pdfmake loads without require(esm)", () => {
  it("require('pdfmake') works with --no-experimental-require-module", () => {
    const out = execFileSync(process.execPath, ["--no-experimental-require-module", "-e", "require('pdfmake'); process.stdout.write('ok')"], { encoding: "utf8" });
    expect(out).toBe("ok");
  });
});
