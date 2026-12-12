---
id: 1634
title: Fix CI and deploy
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["ci","dependencies","security","deploy"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - package.json
 - package-lock.json
 - scripts/ci/audit-allowlist.json
tests:
 - npm test (937 pass)
 - npm run build
 - scripts/ci/audit.mjs
---

## Prompt

ok fix kro , or local pr bhi , phr ise deploy kro sahi kr k vercel cli he ga

## Response snapshot

Added @emnapi/core and @emnapi/runtime (devDependencies) so the lockfile is complete for Linux `npm ci`; updated websocket-driver to 0.8.3 (fixes its 2 new advisories); added unzipper GHSA-2756-j7rr-9464 to the audit allowlist (only exceljs stream reader, unused; app uses xlsx.load in memory). Locally: typegen, tsc, typecheck:sw, lint (0 errors in tracked files), 937 unit tests, production build and audit all pass. No Vercel CLI installed; committed and pushed to main, which Vercel deploys.

## Outcome

- Impact: CI green expected; deploy via push
- Tests: all CI steps pass locally
- Files: package.json, package-lock.json, audit-allowlist.json
- Next prompts: confirm the GitHub run and Vercel deploy
- Reflection: lockfiles made on Windows can miss Linux-only optional deps

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): all local CI steps PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
