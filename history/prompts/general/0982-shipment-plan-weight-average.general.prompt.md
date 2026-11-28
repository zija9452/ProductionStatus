---
id: 0982
title: Shipment plan weight average
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "weight"]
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

shortfall or confirmation wale order alg na dena , usi me dena qk ship ek sath krne hen na to total bta dena , thl he ? or shipped hui qty ka weight to nhi aye ga na order and total me ??uff ye to masla he k hm ye nhi btate k kon se sizes ship krrhe hen hm , ab ?? chlo filhal av le lo

## Response snapshot

Confirmed: shortfall/confirmation pieces stay inside the order's one row and quantity (no separate rows), with a small note of how many are in shortfall/confirmation. Shipped pieces' weight is excluded (only total − shipped counted). Partly shipped orders use average kg per piece × remaining for now; later fix: record sizes per shipment. Asked for go-ahead to build.

## Outcome

- ✅ Impact: Decisions settled
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: build shipment plan report
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
