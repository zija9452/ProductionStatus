---
id: 1338
title: Fix live PDF reports
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "vercel", "pdfmake", "bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - package.json
  - package-lock.json
  - next.config.ts
  - tests/unit/pdfmake-load.test.ts
  - PROGRESS.md
tests:
  - tests/unit/pdfmake-load.test.ts (new; same command failed with ERR_REQUIRE_ESM on 0.3.15)
  - 3100 with NODE_OPTIONS=--no-experimental-require-module: pending PDF 200, pending xlsx 200, shipment-plan PDF 200, shipments reached validation (400)
  - tsc, vitest 820/820 + 1
---

## Prompt

dekh lo vercel cli he is me

## Response snapshot

Diagnosis:
- The Vercel CLI binary was not installed, but its saved login was; ran it with `npx vercel@latest`.
- `vercel logs --query 'level:error AND environment:production'` showed: "Failed to load external module pdfmake: ERR_REQUIRE_ESM: require() of ES Module fontkit/dist/node/index.js from pdfkit/js/pdfkit.js" on runtime nodejs26.x.
- Reproduced locally with `node --no-experimental-require-module -e "require('pdfmake')"`.

Fix: pinned pdfmake to exactly 0.3.14.
- 0.3.14 brings pdfkit 0.20.2, fontkit 2.0.4 and @noble/hashes 1.8.0, which load without require(esm).
- Bundling pdfmake instead was rejected: pdfkit loads its standard fonts through createRequire(__filename), which breaks when bundled.

Verification:
- Rebuilt and started 3100 with the Vercel-like flag.
- As Admin, the Pending PDF and Excel and the Shipment plan PDF were made.

Added:
- a regression unit test;
- a comment in next.config.ts.

The npm audit warnings are unrelated to this change (firebase/grpc, websocket-driver, esbuild, uuid).

The CLI also asked that the account owner turn on 2FA.

## Outcome

- ✅ Impact: PDF reports will work on Vercel after deploy.
- 🧪 Tests: new load test, local Vercel-like run, unit suite
- 📁 Files: 5
- 🔁 Next prompts: deploy, then open the reports on live
- 🧠 Reflection: local Node 24 hid a module-format problem that Vercel's runtime exposes.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, local report run PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
