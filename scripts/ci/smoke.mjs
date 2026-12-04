// Smoke test of a running site (the live one after every deploy, and once a day): the pages open, signed-out users are
// sent to the login, the APIs refuse them, the offline worker is served, and the security headers are on.
// Read-only: no sign-in, no data written. Usage: node scripts/ci/smoke.mjs https://jnsproduction.vercel.app
const base = (process.argv[2] ?? process.env.SMOKE_URL ?? "").replace(/\/$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Usage: node scripts/ci/smoke.mjs <base url>");
  process.exit(2);
}
/** A page slower than this fails (a cold start included). */
const SLOW_MS = 8000;

const checks = [
  { path: "/login", status: 200, type: "text/html", body: /<title>[^<]*J&amp;S/ },
  { path: "/staff/login", status: 200, type: "text/html", body: /<title>[^<]*J&amp;S/ },
  { path: "/", status: [302, 303, 307, 308], to: "/login" },
  { path: "/app/queue", status: [302, 303, 307, 308], to: "/staff/login" },
  { path: "/portal", status: [302, 303, 307, 308], to: "/login" },
  { path: "/api/sync/state", status: 401, type: "application/json" },
  { path: "/api/sync/read?what=changed", status: 401, type: "application/json" },
  { path: "/sw.js", status: 200, type: "javascript" },
  { path: "/manifest.webmanifest", status: 200, type: "manifest+json" },
];
const headers = {
  "strict-transport-security": /max-age=\d{7,}/,
  "x-content-type-options": /nosniff/i,
  "x-frame-options": /sameorigin|deny/i,
  "content-security-policy": /frame-ancestors/i,
  "referrer-policy": /strict-origin/i,
};

let failed = 0;
const fail = (msg) => { failed++; console.log(`FAIL  ${msg}`); };

for (const c of checks) {
  const t0 = Date.now();
  let res;
  try {
    res = await fetch(base + c.path, { redirect: "manual", signal: AbortSignal.timeout(30_000), headers: { "user-agent": "ci-smoke" } });
  } catch (e) {
    fail(`${c.path}: no answer (${e instanceof Error ? e.message : e})`);
    continue;
  }
  const ms = Date.now() - t0;
  const want = Array.isArray(c.status) ? c.status : [c.status];
  const type = res.headers.get("content-type") ?? "";
  const loc = res.headers.get("location") ?? "";
  const problems = [];
  if (!want.includes(res.status)) problems.push(`status ${res.status}, expected ${want.join("/")}`);
  if (c.type && !type.includes(c.type)) problems.push(`type "${type}", expected ${c.type}`);
  if (c.to && !new URL(loc, base).pathname.startsWith(c.to)) problems.push(`goes to "${loc}", expected ${c.to}`);
  if (c.body && !c.body.test(await res.text())) problems.push("page body is not the expected page");
  if (ms > SLOW_MS) problems.push(`slow: ${ms} ms`);
  if (problems.length) fail(`${c.path}: ${problems.join("; ")}`);
  else console.log(`ok    ${c.path} ${res.status} ${ms} ms`);
  if (c.path === "/login") {
    for (const [h, re] of Object.entries(headers)) {
      if (!re.test(res.headers.get(h) ?? "")) fail(`/login header ${h}: "${res.headers.get(h) ?? "missing"}"`);
    }
  }
}

console.log(failed ? `\n${failed} check(s) failed on ${base}` : `\nAll checks passed on ${base}`);
process.exit(failed ? 1 : 0);
