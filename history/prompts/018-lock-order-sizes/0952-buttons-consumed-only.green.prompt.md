---
id: 0952
title: Size buttons consumed only
stage: green
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: 018-lock-order-sizes
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "ui"]
links:
  spec: specs/018-lock-order-sizes/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - tsc
---

## Prompt

estimate me nazar na ayen na take sizes wala button wo to auto nhi a rha kia ?? or jo ho chuke print paper me or transfer me hen un ki entry consumed me aye gi na ?? nhi ?

## Response snapshot

Buttons ("Fetch missing sizes" / "Take sizes from the style again") now show only in the Consumed view. Explained: Estimate is automatic from the style for orders not yet printed; an order already printed but not through Transfer stays in Estimate for fabric and uses its locked (printed) sizes. Yes: orders through Printing appear in Consumed (paper; fabric 0 until Transfer), and through Transfer/Cutting with their fabric; default range last 30 days by use date, other dates via filter. Today 30 parts are in Consumed.

## Outcome

- ✅ Impact: Buttons hidden in Estimate
- 🧪 Tests: tsc clean
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
