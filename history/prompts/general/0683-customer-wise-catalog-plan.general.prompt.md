---
id: 0683
title: Customer-wise catalog plan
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
 - none (plan only; read src/lib/db/schema/catalog.ts)
tests:
 - none
---

## Prompt

Ok , now , pehle hm admin k main account se category and product and style add krte hen , then size specs customer ka ho jata he , to global company ka overwrite ho jata he , and mjhe ab is me customer wise hi krna he , global prn hi rkhna he , k customer ka hm khud hi separate hoga category , product , style , jis me hm or extend kren ge , jes ek parts to dete hi hen , then sizes bhi den ge , phr hr panel/part ka size wise width and height bhi den ge , or fabric gsm bhi den ge, global pr nhi chahiye he , plan btao short me.

## Response snapshot

Short plan, no code:
1. Add a nullable customer_id to category, article and style. Null means global, which stays as it is. A value means that customer's own row.
2. Admin → Customer → Catalog tab: "Copy from global" clones the category, product and style tree into the customer's own rows, which can then be edited and extended. A blank start is also possible.
3. New customer-only tables: style_size (the size list), style_part (each panel/part), part_size_dim (width and height per part and size, with a unit), and style_fabric (fabric and GSM).
4. The order form uses the customer's own catalog if it has one, and global otherwise. Existing orders are not touched, because they store names as text.
5. Global keeps no sizes, dims or GSM.

Open questions: fall back to global or not; copy or blank start; GSM per style or per part; inch or cm. Suggested an ADR.

## Outcome

- ✅ Impact: plan given for approval
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: answers to the questions, then spec and implement
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
