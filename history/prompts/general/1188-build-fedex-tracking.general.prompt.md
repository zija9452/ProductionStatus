---
id: 1188
title: Build FedEx tracking
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "fedex", "shipments"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/tracking/types.ts
 - src/lib/tracking/fedex.ts
 - src/lib/tracking/index.ts
 - src/lib/db/schema/shipment.ts
 - drizzle/0112_shipment_tracking.sql
 - src/lib/requests/shipments.ts
 - src/components/requests/Dispatches.tsx
 - .env.example
 - FEDEX_TRACKING_PLAN.md
tests:
 - sandbox probe: token 200, track 200 (virtual Spanish data for any number)
 - refreshTracking on SH-10137: saved issue/Greenwood; second call skipped (cache); then cleared
 - tsc --noEmit, eslint: pass
---

## Prompt

ok built separately , now start with fedex ,

## Response snapshot

Built per-courier tracking layer: src/lib/tracking (5 common steps, FedEx client with token cache and code mapping, TRACKERS registry by courier name, refresh with 2 h cache, delivered never re-asked, max 4 s wait, never throws). shipment.track_* columns (migration 0112 applied). dispatchesOf refreshes stale rows; Dispatches shows a status pill + place/date/expected. Verified live against sandbox; cleared the fake test status because local and live share the DB. Warned: no sandbox keys on Vercel; production keys later.

## Outcome

- ✅ Impact: FedEx live status works locally
- 🧪 Tests: sandbox end-to-end, tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: view on portal locally; UPS/DHL next; production keys
- 🧠 Reflection: sandbox returns canned data for any number, so shared DB needs cleanup after tests

## Evaluation notes (flywheel)

- Failure modes observed: bash heredoc parse error (switched to Write tool)
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
