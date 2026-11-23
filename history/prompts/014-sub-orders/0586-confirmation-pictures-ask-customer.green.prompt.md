---
id: 0586
title: Confirmation pictures, ask customer, no cancel
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "pictures", "ask-customer"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/confirmations.ts
 - src/lib/domain/confirmation.ts
 - tests/unit/confirmation.test.ts
 - src/app/(staff)/app/confirmation-actions.ts
 - src/components/work/ConfirmationCard.tsx
 - src/components/work/ForwardDialog.tsx
 - src/components/work/StaffChat.tsx
 - specs/016-order-confirmation/spec.md
tests:
 - unit 637 pass; live dev-DB 11/11 (pictures up, no cancel); typecheck; lint
---

## Prompt

incharge se admin pas gyi conf to admin k pas pic hi nhi ayi jo di thi designer ne incharge ko , or admin ko pta he ya nhi pta to wo customer se puche ga na

yhi aye admin pas bhi k ans or ask customer

cancel na ho na

## Response snapshot

- Send to Admin now copies the question's pictures onto the new card, the same file rows Forward makes. Backfilled the one existing card that had no picture.
- Admin's card shows ✓ Answer and ↪ Ask customer. Ask customer opens the Forward dialog on the customer chat with the question and pictures, as a plain message.
- Removed cancel everywhere (domain, server, action schema, card). Spec FR-012 and the edge case updated.
- Live test leftover: a test row had stayed after the earlier failed run (hook timeout) and was deleted.

## Outcome

- ✅ Impact: Admin sees the pictures and can ask the customer; no cancel
- 🧪 Tests: unit, live DB, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner check → phase 3
- 🧠 Reflection: none
