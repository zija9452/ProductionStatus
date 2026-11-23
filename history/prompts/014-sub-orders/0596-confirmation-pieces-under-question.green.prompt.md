---
id: 0596
title: Pieces under the question
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "ui"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ConfirmationList.tsx
tests:
 - npx tsc --noEmit (pass); eslint (clean)
---

## Prompt

mtlb k question then order sheet ya pic jo bhi di ho designer ne then ans aye

## Response snapshot

In each two-person talk, the order is now: the question (with its pictures in the bubble), then the held pieces as an order-sheet table right under it, then the replies and the answer. The separate pieces section at the bottom of the panel is removed. The customer tab gets the pieces in words only (sent with Ask customer).

## Outcome

- ✅ Impact: question → sheet or pictures → answer, in one flow
- 🧪 Tests: typecheck, lint
- 📁 Files: ConfirmationList.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
