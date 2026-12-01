---
id: 1193
title: Tracking box and API output
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "fedex", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TrackingBox.tsx
 - src/app/tracking-actions.ts
 - src/lib/tracking/index.ts
 - src/lib/tracking/fedex.ts
 - src/lib/tracking/types.ts
 - src/components/requests/Dispatches.tsx
 - src/components/work/Shipments.tsx
tests:
 - sandbox call for 45456657657: HTTP 200, HL Ready for pickup, 16 scan events
 - tsc --noEmit, eslint: pass
---

## Prompt

Tracking 45456657657
Delayed (test)
Greenwood, United States · 20 May yi trackig he ?? mtlb user tracking nmb pr click kre or tracking box open ho ? aesi professional ui nhi he ?

key val air me aye data , ta k samjh bhi to aye na , or mazeed advance and professional kro ui

show me the output of this api ?

api link ?

show me the output of this api ?

## Response snapshot

Built clickable tracking number (customer Dispatched line, staff shipment detail and order Shipments table) opening a Shipment tracking box: status header with icon + FedEx note, 4-step progress, key-value details (tracking no + copy, courier, shipment ID, shipped on, pieces, status, location, last update, expected delivery), full scan-history timeline, courier website link, test-data badge. Server action trackShipment (customer own shipments only, any staff). Fixed HL/HP (ready for pickup) mapped to out_for_delivery instead of Delayed; event text uses FedEx description. Showed API endpoints (oauth/token, track/v1/trackingnumbers on apis-sandbox.fedex.com) and trimmed sandbox output; full JSON saved to scratchpad.

## Outcome

- ✅ Impact: professional tracking box
- 🧪 Tests: sandbox call, tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: user views locally; deploy; production keys
- 🧠 Reflection: HL had been wrongly mapped to Delayed

## Evaluation notes (flywheel)

- Failure modes observed: wrong status mapping for HL
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
