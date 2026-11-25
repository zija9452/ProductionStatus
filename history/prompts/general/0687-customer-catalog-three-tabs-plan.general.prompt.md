---
id: 0687
title: Customer catalog three tabs plan
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "customer", "fabric", "size-specs", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (plan only)
tests:
 - none
---

## Prompt

yr catalog me abhi category , product , style , panels , sizes dene hen , size specs , mockup pattern , and physical ka pattern jo k effect krta he mockup me , samjh ayi ?? or fabric ka alg tab hoga , whn fabric dale jayen ge ui se , width and height ka alg tab hoga , k tamam sizes k panels ajayen ge whn , sirf width and height dega admin , samjh ayi ??? or yhi catalog usi customer ko show hoga , ksii or ko nhi

## Response snapshot

Restated the plan as 3 tabs on each customer's page:
1. Catalog: category → product → style → panels → sizes, and per style its size specs, mockup pattern and physical pattern (the real pattern that affects the mockup).
2. Fabric: add fabrics, with GSM required.
3. Width & Height: lists every style, size and panel automatically; the admin only types width and height. New panels or sizes appear there automatically.

The catalog shows only to that customer. The global catalog uses the same tabs and shows only in the Admin's Add Order. The old Size Specs tab is replaced by Catalog. Asked only about the unit (inch or cm) and whether to start on spec.

## Outcome

- ✅ Impact: plan confirmed back to the user
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: unit answer, then spec and implement
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
