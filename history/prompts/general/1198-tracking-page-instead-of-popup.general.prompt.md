---
id: 1198
title: Tracking page instead of popup
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "ui", "routing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TrackingBox.tsx
 - src/app/(portal)/portal/track/[code]/page.tsx
 - src/app/(staff)/app/track/[code]/page.tsx
 - src/lib/tracking/index.ts
 - src/app/tracking-actions.ts (deleted)
tests:
 - tsc --noEmit, eslint: pass
---

## Prompt

ye pop up na aye page hi ajaye ? or back button , ye too much lg rha he pop up , mene kahi nhi dekha

## Response snapshot

Replaced the pop-up with a page: tracking number is a link to /portal/track/SH-… (customer, own shipments only) or /app/track/SH-… (any staff). Page: ← Back (browser back, fallback to orders/app), title Shipment tracking, status header, progress bar, key-value details. Loading spinner while asking FedEx. Removed the pop-up server action.

## Outcome

- ✅ Impact: page with Back instead of pop-up
- 🧪 Tests: tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: user checks locally
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
