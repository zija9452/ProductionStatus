---
id: 0707
title: Old design category article style
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["order", "old-design", "catalog", "style"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order.ts (PickCategory.style, OldDesignProduct)
 - src/lib/requests/schemas.ts (old design style)
 - src/components/requests/OldDesignDialog.tsx (Category → Article → Style)
 - src/components/requests/OrderWizard.tsx (products type; old line label "Jersey · Round Neck Jersey")
 - src/app/(portal)/portal/[tab]/new/page.tsx, src/app/(staff)/app/new-order/page.tsx (category + styles per product)
 - src/lib/requests/create-order.ts (style checked against the product; saved as neck_style on the mockup article and order line)
tests:
 - vitest 682 passed; tsc, eslint clean (dialog not tried in the browser)
---

## Prompt

kia hona chahiye he , category k bd ofc article then style bhi

## Response snapshot

The Old design pop-up is now Team name → Category → Article → Style, all from the catalog:
- In the portal, the customer's own catalog. In Admin's Add Order, their own and then global, with categories marked "(Global)".
- Each list fills from the one before it, and when there is only one choice it is picked automatically.
- All three are required.
- The server checks that the style belongs to the article, and saves it as the style of both the old-design mockup article and the order line. So the style shows where an order's style is shown, such as the job sheet and the Style & Cut column of the reports.
- In the wizard the line reads "Jersey · Round Neck Jersey".
- An old-design draft saved before this, with no style, asks to remove the line and add it again.

## Outcome

- ✅ Impact: old designs carry category, article and style
- 🧪 Tests: pass; browser check pending
- 📁 Files: as listed
- 🔁 Next prompts: browser check; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
