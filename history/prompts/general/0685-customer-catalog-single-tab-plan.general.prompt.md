---
id: 0685
title: Customer catalog single tab plan
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "customer", "size-specs", "plan"]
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

or alg alg se ui na do , bs catalog ka tab de dena , usi me category add and select , the product isi tra add and select , then parts add , sizes dene hen , or yes hr size k parts ki width ad height dene ka option , ye to dynamic hogi bn jayi gi admin bd de ga width and heigt , or fabric ki unit gsm nmb lazmi den ge , coz usi se weight nikle ga , btao plan short me

## Response snapshot

Plan: one "Catalog" tab on the customer page, worked through top to bottom:
1. Category: pick one or add a new one.
2. Product: pick one or add a new one.
3. Parts: add them (Front, Back, Sleeve…).
4. Sizes: add them (S, M, L…).
5. Width and height grid: one row per part and one column per size, created automatically and left blank for the admin to fill in later.
6. Fabric: name plus a required GSM number.

Weight would come from width × height × GSM, summed over the parts and multiplied by qty. This is customer-only, the global catalog is not changed, and a customer with no catalog cannot submit a mockup.

DB: customer_id on category and product, plus new tables catalog_part, catalog_size, part_size_dim and catalog_fabric. Asked: is style dropped or kept between product and parts; and inch or cm.

## Outcome

- ✅ Impact: plan simplified to one tab
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: style and unit answers, then spec and implement
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
