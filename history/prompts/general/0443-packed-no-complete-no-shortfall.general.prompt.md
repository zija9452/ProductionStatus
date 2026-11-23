---
id: 0443
title: Packed order no complete no shortfall
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["packing", "shortfall", "sub-orders"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/shortfalls.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (462 passed)
---

## Prompt

koi aese order jo packed ho chuke hen , to us me shortfall nhi create ho skti na , or na hi wo agy shipment ko forward kren ge , ye dono button hta do packed se

## Response snapshot

The top bar already hid them for a packed part (packedAt), but the "Your action" box still offered "Complete · send to Shipment" and "⚠ Report shortfall". Packing now gets no "complete" action on a packed part, so neither button shows. Server: completeStage refuses a packed part ("goes to Shipment with the other articles"), reportShortfall refuses one. Checked that the group dispatch (dispatchPackedParts / last part's packing) moves packed parts with a direct update, not completeStage, so it still works.

## Outcome

- ✅ Impact: packed parts can't be sent on alone or get shortfalls
- 🧪 Tests: tsc, eslint, vitest pass
- 📁 Files: listed above
- 🔁 Next prompts: none
- 🧠 Reflection: Admin's "dispatch packed early" stays

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
