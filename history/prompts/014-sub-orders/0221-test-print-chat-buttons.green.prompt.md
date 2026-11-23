---
id: 0221
title: Test print chat buttons
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","chat","customer","consistency"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/Conversation.tsx
 - src/components/requests/chat.tsx
tests:
 - npx vitest run (315 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

chats me bhi button ata tha na ?? isi ka ?? mpckup me

(mid-turn) consistency rkho

## Response snapshot

- The customer chat now shows "Request changes" and "✓ Approve" under the test print message (the current TP Rev's photos), like a mockup article's message.
- Request changes makes the message box a reply: "Write what to change on the test print (Rev n)". Send runs c_changes with that note.
- ✓ Approve runs c_approve.
- Consistency changes:
  - The customer sees "Rev n" (card and chat caption "🧪 Test print · Rev n"); staff keep "TP Rev n".
  - Button order, labels and toast follow the mockup's.

## Outcome

- ✅ Impact: the test print is answered in the chat and on the card, the same way as a mockup.
- 🧪 Tests: 315 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; commit.
- 🧠 Reflection: the buttons show only under the TP Rev waiting for an answer.
