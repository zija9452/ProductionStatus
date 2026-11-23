---
id: 0225
title: Test print rev history after changes
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","customer","revisions"]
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

rev history q nhi n rhi he cust k pas ? ye rev hogya na 1 , to ab ?

(mid-turn) dusre me bne ga ?

## Response snapshot

- After the customer asks for changes, the card now shows only "Earlier revisions (n)" with Rev 1 ("↩ Changes asked", their words, photos). This matches a mockup article back in design.
- Before, Rev 1 still showed as the current test print.
- The new sample J&S makes comes as Rev 2. It then shows on top with ✓ Approve / Request changes, and Rev 1 stays under Earlier revisions.
- Earlier revisions was extracted into its own component, and the approved Rev is light green as on mockups.

## Outcome

- ✅ Impact: the customer's revision history follows the mockup rules.
- 🧪 Tests: typecheck and lint clean.
- 📁 Files: TestPrintCard.tsx.
- 🔁 Next prompts: browser check; commit.
- 🧠 Reflection: TP Rev numbers only go up on the customer's change requests, so Rev 2 is the next sample.
