---
id: 0580
title: Confirmation phase 2 whole scope
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "whole-scope", "chat-card", "lists"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/confirmations.ts
 - src/app/(staff)/app/confirmation-actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/lists.ts
 - src/lib/requests/schemas.ts
 - src/components/work/ConfirmationTop.tsx
 - src/components/work/ConfirmationCard.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/ProduceTop.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/chat.tsx
tests:
 - live dev-DB run (9 checks pass; temp file kept out of the repo)
 - npx vitest run (40 files, 632 pass)
 - npx tsc --noEmit (pass); eslint (clean)
---

## Prompt

ok

## Response snapshot

Phase 2 (whole scope) done:
- Backend: raise and move in a transaction. The row is locked so a Submit at the same moment waits. Moves are conditional on status, holder and direction, so a second click gets "has moved". Each step writes a chat card (request_message.confirmation_id) in the pair's chat, and history kinds drive the bells.
- Submit lock on the server (before and inside the transaction) and a disabled Upload & submit button.
- ❓ Confirmation side bar (Whole order, question, pictures with pending upload).
- Yellow and green cards in the chats, with the holder's buttons on the latest card.
- "On confirmation" tag and chip. The Filing Incharge queue and Admin Inbox include the parts whose confirmations they hold. The Orders chip leaves out whole-held parts.

## Outcome

- ✅ Impact: whole-order confirmation works end to end
- 🧪 Tests: live DB 9/9, unit 632, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check → phase 3 (pieces)
- 🧠 Reflection: none
