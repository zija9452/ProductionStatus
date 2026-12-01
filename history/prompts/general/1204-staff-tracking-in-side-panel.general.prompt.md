---
id: 1204
title: Staff tracking in side panel
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "fedex", "staff", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/tracking/fedex.ts
 - src/lib/tracking/types.ts
 - src/components/requests/TrackingBox.tsx
 - src/components/work/Shipments.tsx
 - src/app/(staff)/app/shipment-actions.ts
 - src/app/(staff)/app/track/[code]/page.tsx (deleted)
tests:
 - trackingPage(SH-DUMMY-T2): 16 FedEx facts, 27 scans
 - tsc, eslint: pass
---

## Prompt

admin pr bhi whi details ayen nazar jo k customer ko ayi hen , or details me , sb details nazar ayen jo jo fedex a se a rhi hen , or side bar me hi open hon details ek new side bar ajaye na , back button k sath jese shipment ki side bar ka flow he

## Response snapshot

Staff (Shipment/Admin): clicking the tracking number (or the open arrow) in the shipment side panel opens Tracking inside the same panel with the crumb trail (SH-… › Tracking) to go back; also from Order ref → order → Shipments table. Shows the customer view (status, progress, details) plus "All FedEx details" (network, service type, message, reason/action, sender/receiver/origin/destination addresses, label/ship/pickup dates, standard delivery, packaging, package n of m, weight kg/lb, dimensions, special handling, references, attempts, proof of delivery) and Scan history. Customer page unchanged. Staff /app/track page removed. New action shipmentTracking (Shipment/Admin).

## Outcome

- ✅ Impact: staff full tracking in panel
- 🧪 Tests: sandbox facts, tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: user checks; hide history if unwanted
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
