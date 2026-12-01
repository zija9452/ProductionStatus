---
id: 1197
title: More tracking details and statuses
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
 - src/lib/tracking/types.ts
 - src/lib/tracking/fedex.ts
 - src/components/requests/TrackingBox.tsx
tests:
 - trackDetail on 3 sandbox numbers: out_for_delivery / delivered (Received by ROLLINS, Shipping/Receiving) / ready for pickup
 - tsc --noEmit, eslint: pass
---

## Prompt

(pasted tracking box: Tracking number 231300687629630, Courier Fedex, Shipment ID SH-DUMMY-T1, Shipped on Tue 01 Dec 2026, Pieces 6, Status In transit (On FedEx vehicle for delivery), Current location Miami, Last update Sat 04 Jan 2014 16:55, Expected delivery Sun 31 Dec 2023)

 pohnch gya ho arrived waghera kch nhi ? bs itni hi details hen kia ?

Test data , remove it

mje complete btao kia kia hota he status me

## Response snapshot

Added From, To, Service, Weight, Delivery attempts, and when delivered Received by + Delivered to. Status now from FedEx exact code first (was In transit while FedEx said On vehicle for delivery). Removed Test data badge. Explained the 5 app statuses and which FedEx codes map to each; Delivered shows Delivered on + Received by + Delivered to.

## Outcome

- ✅ Impact: richer box, correct status
- 🧪 Tests: sandbox, tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: n/a
- 🧠 Reflection: derivedCode is broader than code

## Evaluation notes (flywheel)

- Failure modes observed: wrong status from derivedCode
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
