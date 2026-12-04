// CI: fails on any high or critical advisory in the production dependencies that is not in audit-allowlist.json with a
// reason and a review date still ahead. Moderate and low are printed, not failed. No packages needed.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const allow = new Map(JSON.parse(readFileSync(new URL("./audit-allowlist.json", import.meta.url), "utf8")).advisories.map((a) => [a.id, a]));
let raw;
try {
  raw = execSync("npm audit --omit=dev --json", { encoding: "utf8", maxBuffer: 64e6, stdio: ["ignore", "pipe", "ignore"] });
} catch (e) {
  raw = e.stdout; // npm audit exits 1 when it finds anything
}
const report = JSON.parse(raw);
const today = new Date().toISOString().slice(0, 10);
const fail = [];
const seen = new Set();
for (const [name, v] of Object.entries(report.vulnerabilities ?? {})) {
  for (const x of v.via) {
    if (typeof x === "string") continue;
    const id = x.url.split("/").pop();
    if (seen.has(id)) continue;
    seen.add(id);
    const a = allow.get(id);
    const serious = x.severity === "high" || x.severity === "critical";
    const status = !serious ? "note" : !a ? "FAIL (new)" : a.review < today ? "FAIL (review date passed)" : "accepted";
    console.log(`${status.padEnd(26)} ${x.severity.padEnd(9)} ${id} ${name}: ${x.title}`);
    if (status.startsWith("FAIL")) fail.push(id);
  }
}
if (fail.length) {
  console.error(`\n${fail.length} high/critical advisory(ies) need attention: update the package, or add it to scripts/ci/audit-allowlist.json with the reason it cannot reach the app.`);
  process.exit(1);
}
console.log("\nDependency audit passed.");
