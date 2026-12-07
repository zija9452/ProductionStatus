---
id: 1395
title: Chat system line after approval
stage: general
date: 2026-12-07
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["chat","ordering","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/chat.tsx
 - src/components/requests/Conversation.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/StaffConversation.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/requests src/components/work (pass, 1 old warning in FabricUse.tsx)
 - npx vitest run (64 files, 831 tests pass)
---

## Prompt

Every article is approved. You can place your order now. · 9:20 AM
  ✓ Article 1 · Jersey · Round Neck Jersey · Rev 0 approved · 9:20 AM , ye agy peeche q a rha he chats me , pehle to approved hua , then place krna he order

## Response snapshot

Cause: the approval history row and the "Every article is approved" system message are inserted in one transaction (workflow.ts applyArticleAnswer / applyCustomerOnRev), so Postgres now() gives both the same timestamp; the chat sorts by time and on a tie keeps the join order (saved messages first). Fix: new inTimeOrder(saved, moves) in chat.tsx sorts by time and, on equal times, puts saved system messages after the moves. Used in the customer chat (Conversation), staff customer chat (StaffConversation) and staff team chats (StaffChat). Fixes already saved rows too; no DB change. Same tie also covered "You approved the test print Rev N…".

## Outcome

- ✅ Impact: "✓ Article … approved" now shows before "Every article is approved…".
- 🧪 Tests: tsc, eslint, vitest (831) pass.
- 📁 Files: 4 changed.
- 🔁 Next prompts: check in the live chat.
- 🧠 Reflection: Same-transaction rows share one timestamp; ordering ties need a rule.
