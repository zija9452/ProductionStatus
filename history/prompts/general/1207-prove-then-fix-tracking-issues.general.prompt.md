---
id: 1207
title: Prove then fix tracking issues
stage: green
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "tests", "cleanup", "timezone", "cache"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/tracking/types.ts
 - src/lib/tracking/format.ts
 - src/lib/tracking/fedex.ts
 - src/lib/tracking/index.ts
 - src/components/requests/TrackingBox.tsx
 - src/lib/requests/shipments.ts
 - src/lib/db/schema/shipment.ts
 - drizzle/0113_drop_shipment_tracking.sql
 - tests/unit/tracking.test.ts
 - FEDEX_TRACKING_PLAN.md
 - scripts/seed-dummy-tracking.mts
tests:
 - before: unused exports in 0 files, same scan 23:03 UTC vs 04:03 PKT, no tracking tests, 2 FedEx calls for 2 opens
 - after: unused code gone, local time 06:55 from text, 22 new tests pass, 1 FedEx call for 2 opens
 - vitest all: 54 files / 765 tests pass; tsc OK; eslint OK; next build OK
---

## Prompt

still fixes me pehle test kro , k ye issue hen phr unhen fix krom, then me deployed krun

## Response snapshot

Proved 4 issues first, then fixed: removed dead code (refresh/withTracking/TrackFields/test/link/batch, unused selects) and dropped the 5 empty track_* columns (0113, verified 0 filled); times kept as FedEx ISO strings and shown as scan-local time via format.ts (TZ-independent); 10-min in-memory cache (failures not cached); 22 unit tests (code mapping, parsing, OD vs IT, time format, cache). Re-ran proofs, full suite, tsc, eslint, next build: all pass. Deploy notes: do not put sandbox keys on Vercel (customers would see sample data); without keys the page says no live updates yet; production keys later; commit not done.

## Outcome

- ✅ Impact: 4 issues proven and fixed
- 🧪 Tests: 765 pass, build OK
- 📁 Files: see list
- 🔁 Next prompts: deploy, production keys, cleanup dummy data
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
