---
id: 0587
title: Confirmations page in the sidebar
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "nav", "page"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/nav.ts
 - tests/unit/nav.test.ts
 - src/components/ui/nav-icons.ts
 - src/lib/requests/lists.ts
 - src/lib/requests/confirmations.ts
 - src/app/(staff)/app/confirmation-actions.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/app/(staff)/app/layout.tsx
 - src/components/work/ConfirmationList.tsx
 - src/components/work/ConfirmationTop.tsx
 - src/components/work/WorkList.tsx
 - specs/016-order-confirmation/spec.md
 - specs/016-order-confirmation/tasks.md
tests:
 - unit 638 pass; live dev-DB 13/13 (orders to create, lists per person, counts, detail, access); typecheck; lint
---

## Prompt

ok perfect , lekin confirmation ka alg se tab do jhn se ye create ho side panel me button nhi do , hn inbox me aese rhe lekin create and show kahi or bhi hon , jese k ek side bar me tab de do nav ki

ok

## Response snapshot

- A Confirmations sidebar tab for the Filing Designer, the Filing Incharge and Admin (listed once for an Incharge who designs).
- Its count is the open confirmations waiting on me.
- The page works like Shortfalls:
  - "+ Create confirmation" on the left: pick one of your orders, then the form with ‹ Another order;
  - chips Open / Confirmed / All and the top search;
  - a table (Order #, Customer, Question, What waits, With, Asked by, Date).
- A row opens a side panel: every step with its pictures, the answer, the holder's buttons, ↪ Ask customer (forwards the question and pictures to the customer chat) and Open order.
- The ❓ button is gone from the order panel. The ⏸ On confirmation tag, the Inbox chip, the chat cards and the Submit lock stay.

## Outcome

- ✅ Impact: confirmations created and shown on their own page
- 🧪 Tests: unit, live DB, typecheck, lint (not seen in the browser yet)
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check → phase 3
- 🧠 Reflection: none
