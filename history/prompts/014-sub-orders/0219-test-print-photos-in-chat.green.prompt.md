---
id: 0219
title: Test print photos in chat
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","chat","customer","data-fix"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/channels.ts
 - src/components/requests/chat.tsx
tests:
 - npx vitest run (315 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

The photos are in the chat below. pics to pohnchi hi nhi , jese mockup ata he customer ko , dekho mockup k revision ka or kese approved ka chats ka kia flow thga 4

## Response snapshot

- Cause found in the data: OR-1001-1's photos were sent before the new flow.
  - They were 3 "reply" files in the Incharge → Admin chat.
  - Admin then pressed Send, so nothing was attached for the customer.
- Mockup flow checked: "Sent to customer" shows in the customer chat with that revision's pictures (movesAsMessages + CUSTOMER_CHAT_MOVES).
- The test print now works the same way:
  - "Test print sent to customer" was added to the customer chat moves.
  - movesAsMessages attaches the TP Rev's photos to "Test print photos to Admin" and "Test print sent to customer", captioned "🧪 Test print · TP Rev n".
- Data fix (additive only): OR-1001-1's 3 photos were copied as tp_photo, TP Rev 1, first photo main. Nothing was deleted.

## Outcome

- ✅ Impact: the customer sees the test print photos in the card and in the chat, like a mockup.
- 🧪 Tests: 315 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check as the customer of OR-1001-1.
- 🧠 Reflection: the TP Rev of a move = customer change requests before it + 1.
