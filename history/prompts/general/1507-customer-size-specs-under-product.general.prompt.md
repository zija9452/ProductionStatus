---
id: 1507
title: Customer size specs under Product
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["admin","size-specs","planning"]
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

ab mjhe customer k size specs ka bhi option dena he , ye bhi product me dena he ta k staff dal ske , or udhr bhi rhe , to kese dun ?

## Response snapshot

Proposed a "Customer Size Specs" page under Product ▾: pick a customer at the top, then the same style list and form as Customers → <customer> → Catalog (CustomerCatalogAdmin + saveCustomerStyle). Same data, so a spec added in either place shows in both. Asked who "staff" means (Admin only, or other roles too) before building.

## Outcome

- ✅ Impact: Plan given; no code yet.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: build the page after the user answers.
- 🧠 Reflection: Administration is Admin-only; non-admin access would need a permission change.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
