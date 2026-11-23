---
id: 0590
title: Confirmation never called shortfall
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "labels", "pieces", "bug"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shortfall.ts
 - src/lib/domain/confirmation.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/confirmations.ts
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/requests/OrderWizard.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/ShortfallForm.tsx
 - src/components/work/ConfirmationCard.tsx
 - src/components/work/ConfirmationList.tsx
tests:
 - unit 639; live dev-DB pieces 7/7, whole 13/13; typecheck; lint
---

## Prompt

wo to shortfall me chle gye , confirmation likha aye na , or yhi sheet jaye bhi incharge k pas phr admin phr customer k pas , ta k use pta chle k pucha kia he , mtlb wo piece , or confirmation ki side bar me bhi wo confirmation then piece ayen k ye ye hen , or order me confirmation l;ikha ye , shortfall nhi

or puray order pr to nhi aye ga confirmation ka tag qk sirf piece hen na or un ki conformation entry bn gyi he to order se to htao ye tag , ta k agy den to agy walo ko confusion na ho

pd em bhi confirmation hi rkho na , unhen pta hoga k abhi confirmation pr eh , samjh jayen ge wo log ,

qk shortfall agai chlta he , confirmation wala piece again thori chlta he na

short me flow btao , or btao kia kliya he ,s hort me

admin me bhi confirmation ka alg hi tab ho

## Response snapshot

- C entries are never called shortfalls. heldName/heldTitle give "C1 · Confirmation":
  - in the sheet preview (yellow row);
  - in "You should receive" and the merged note;
  - in the order panel, with its own "Confirmations" table and field;
  - in the shortfall form;
  - in production.
- They are left out of the Designing shortfall chips. Once answered, they are worked from the Confirmations page (EntryWork reuses SfTop: the designer's file, the Incharge's approve).
- Pieces go with the question: the chat card lists them; Ask customer adds "Pieces: …"; the page panel shows the list and where the entry is.
- The order tag and list chip only count whole-order confirmations.
- Fixed a bug the live test found: unqualified columns in correlated subqueries pulled every piece. Now "confirmation"."shortfall_id" and "shortfall"."id" are written out in full.
- Admin already has the Confirmations tab.

## Outcome

- ✅ Impact: confirmation pieces read as confirmation everywhere; the sheet goes up with the question
- 🧪 Tests: unit, live DB, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check; commit
- 🧠 Reflection: always qualify outer columns in sql`` subqueries
