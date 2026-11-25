---
id: 0706
title: Old design article source
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["order", "old-design", "catalog"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (read src/components/requests/OldDesignDialog.tsx, create-order.ts)
tests:
 - none
---

## Prompt

old design me team name k neeche article a rha he , kia ana chahiye he , catalog ?? order dety wakt

## Response snapshot

Yes, the "Article" list under Team name comes from the catalog. In the customer's portal it lists only their own catalog's products. In Admin's Add Order it lists that customer's own products, then the global ones marked "(Global)". The order saves the product's real name, never the "(Global)" mark. A customer with no catalog gets an empty list and cannot add an old design. It shows only the product name ("Jersey"), with no category or style. Asked whether to show "Category · Product" and/or let them pick the style too.

## Outcome

- ✅ Impact: explained
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner's choice on category/style in the old-design article list
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
