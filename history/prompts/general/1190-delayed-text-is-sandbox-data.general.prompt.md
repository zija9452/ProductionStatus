---
id: 1190
title: Delayed text is sandbox data
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "fedex", "sandbox"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/tracking/index.ts
 - src/lib/tracking/fedex.ts
 - src/lib/tracking/types.ts
 - src/lib/requests/shipments.ts
 - src/components/requests/Dispatches.tsx
 - src/components/work/Shipments.tsx
tests:
 - tsc --noEmit, eslint: pass
 - cleared saved fake status on SH-10137
---

## Prompt

and where we see the tracking status and the customer?

Delayed and why this text is showing on the customer page

C:\Users\Administrator\Pictures\Capture.PNG

## Response snapshot

Where: customer order page (Dispatched line), staff Shipments list → shipment detail "Tracking status" row, and shipment → Order ref → Shipments table "Tracking status" column (staff display added now; earlier claim that staff saw it was wrong). "Delayed · Greenwood, United States · 20 May" on OR-1691-1 = FedEx sandbox canned answer (any number gets fake data; DE delivery exception maps to Delayed), saved again when the page was opened locally after the first cleanup. Fix: test keys never save to the DB; shown live with "(test)"; cleared SH-10137 again.

## Outcome

- ✅ Impact: no fake status can reach the live site; staff can see status
- 🧪 Tests: tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: production keys / deploy
- 🧠 Reflection: should have blocked sandbox writes from the start (shared DB)

## Evaluation notes (flywheel)

- Failure modes observed: claimed staff saw the status before checking; sandbox data saved to shared DB
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
