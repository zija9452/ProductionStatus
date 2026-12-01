---
id: 1189
title: Same tracking number used
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "fedex"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/tracking/index.ts
tests:
 - tsc --noEmit, eslint src/lib/tracking: pass
---

## Prompt

we give tracking number when we created a shipping in our site , so , the same number it witll track

## Response snapshot

Yes: it tracks the Tracking number saved in the Shipment form (shipment.tracking_no) when the courier is Fedex; no extra entry. Small fix: spaces/dashes stripped before asking FedEx. Notes: courier must be chosen as Fedex; wrong number = just number shown; status appears a few hours after FedEx scans it.

## Outcome

- ✅ Impact: confirmed + space-tolerant numbers
- 🧪 Tests: tsc, eslint
- 📁 Files: src/lib/tracking/index.ts
- 🔁 Next prompts: deploy/production keys, UPS/DHL
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
