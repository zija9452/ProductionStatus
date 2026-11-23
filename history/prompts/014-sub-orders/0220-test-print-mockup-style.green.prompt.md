---
id: 0220
title: Test print in mockup style
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","customer","ui"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TestPrintCard.tsx
 - src/components/requests/OrderDetails.tsx
 - src/components/requests/CustomerRequests.tsx
tests:
 - npx vitest run (315 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

change na kro style and ui , jese mockup ki thi wese hi rkho , dekho kesi thi us ki , and revision ki bhi

## Response snapshot

- The custom 70/30 test print card was replaced by TestPrintWork, a copy of the mockup's "Your mockup" block (ArticleWork) with the same classes:
  - "YOUR TEST PRINT" label and "Rev n" chip
  - the same Gallery
  - the same ArticleAnswer: ✓ Approve / Request changes with a note box
  - the same "Earlier revisions (n)" list: each Rev opens with its photos, date, outcome pill and "↩ You: …" note
- It sits inside the article's card on the order page, as the mockup's block does inside its product card.
- Only TP Revs J&S sent are shown.

## Outcome

- ✅ Impact: the customer sees the test print exactly like a mockup and its revisions.
- 🧪 Tests: 315 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check as the customer.
- 🧠 Reflection: copied the markup rather than generalising ArticleWork, which is tied to mockup_rev and item stages.
