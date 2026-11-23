---
id: 0444
title: Packing without Send to Shipment and Shortfall
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["packing", "shipment", "shortfall"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/production.ts
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/shortfalls.ts (reverted only)
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (462 passed)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , tmne jo kia he use revert kr do , coz ye do button htane the

abhi ye button hta do , phr hm shipment pr create shipment ka button den ge , jahn dropdown me ye saray order dikhen ge jo packed me he , phr whn se shipment plan ki jaye gi , or jo jo shipment me add kr len ge wo hat jayen ge packed se

## Response snapshot

Reverted the packedAt-only change (work-actions, completeStage, reportShortfall). Then at the Packing stage: no "complete" action (so no "Send to Shipment" in the top bar or the action box) and no Shortfall (reportsShortfalls excludes packing). New sendsOnItself(stage) (false for packing); completeStage refuses at Packing ("Packed: Shipment adds it to a shipment"). Orders at Packing now wait there for Shipment's coming "Create shipment" plan.

## Outcome

- ✅ Impact: Packing only holds packed orders
- 🧪 Tests: tsc, eslint, vitest pass; e2e production.spec Packing → Shipment steps will need updating with the shipment plan
- 📁 Files: listed above
- 🔁 Next prompts: build Shipment's "Create shipment" (pick packed orders, plan, move them)
- 🧠 Reflection: first misread "packed" as the sub-order packedAt state

## Evaluation notes (flywheel)

- Failure modes observed: misunderstood which buttons/state the owner meant
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
