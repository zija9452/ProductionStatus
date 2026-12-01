---
id: 1195
title: No status beside tracking number
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/Dispatches.tsx
 - src/components/work/Shipments.tsx
 - src/lib/requests/shipments.ts
tests:
 - tsc --noEmit, eslint: pass
---

## Prompt

Out for delivery (test)
Greenwood, United States · 20 May tracking nmb k brabr me ye bhi show na ho

## Response snapshot

Removed the status pill + place/date beside the tracking number (customer Dispatched line, staff order Shipments table column, staff shipment Tracking status row). Status now only inside the tracking box on click. Pages no longer call FedEx on load (one call per click only).

## Outcome

- ✅ Impact: clean line; fewer API calls
- 🧪 Tests: tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: n/a
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
