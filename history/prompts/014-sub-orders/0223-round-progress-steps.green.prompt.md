---
id: 0223
title: Round progress steps
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","rounding"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/CustomerRequests.tsx
 - src/components/requests/ArticleSteps.tsx
 - src/components/requests/SendingOverlay.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

✓
Submitted
2
Test print
3
Your approval
4
In production
5
Dispatched

 ye bhi round me kro jese the pehle

## Response snapshot

`keep-round` was added to the customer's progress step circles (ProgressSteps), and for consistency to the article step circles (ArticleSteps) and the sending spinner. All three are round again, as before.

## Outcome

- ✅ Impact: the step circles are round again.
- 🧪 Tests: typecheck clean.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check.
- 🧠 Reflection: the global square rule needs keep-round for every circle that should stay a circle.
