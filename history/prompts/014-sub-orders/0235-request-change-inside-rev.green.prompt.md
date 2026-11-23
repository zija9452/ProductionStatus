---
id: 0235
title: Request a change inside the Rev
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
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TestPrintCard.tsx
tests:
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

Request a change ye main pr na aye , revision open kren is ka tb aye , wrna cust ko samne naar agya to br br deta rhe ga

## Response snapshot

- "Request a change" moved off the main approved block. It now shows only inside the approved Rev, when the customer opens it in "Earlier revisions", as with a mockup's after-approval change.
- It is hidden while a request already waits for J&S.

## Outcome

- ✅ Impact: customers cannot fire change requests with one tap on the main view.
- 🧪 Tests: typecheck and lint clean.
- 📁 Files: TestPrintCard.tsx.
- 🔁 Next prompts: browser check.
- 🧠 Reflection: same placement as mockup's ChangeRequestBox (revActions).
