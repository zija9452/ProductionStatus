---
id: 0995
title: Shipment plan flow summary
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

 short me pura flow btao ab

## Response snapshot

Short flow: Reports → Generate report → Shipment plan; pending orders (Admin to Packed, partly shipped with pieces left, shortfall/confirmation pieces inside) split into 4 sections, each order in the first that fits: Rush; Deadline (dispatch date ≤ 3 days or past, "On confirmation" badge); 1 week after approval (TP approved, else confirmation answered, else order date; ≥ 7 days; not while TP waiting / confirmation open); Remaining (search). Per section: search-dropdown customers → orders ticked "Add to SP" → untick. Step 3: per-customer qty + weight and total (≈ for partly shipped, "No weight" when missing). Show PDF / Download Excel in Pending list format + Plan, Approved, Weight columns. Later: Super Rush, per-size shipping.

## Outcome

- ✅ Impact: Clarified
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
