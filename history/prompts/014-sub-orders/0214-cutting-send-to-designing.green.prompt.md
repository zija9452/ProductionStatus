---
id: 0214
title: Cutting sends test print to Designing
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","production"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/work-actions.ts
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

test print kbhi bhi stitching me nhi jata he na , gr test print he to cutting pr ye option aye sent to designing

## Response snapshot

- Confirmed: a test print never goes to Stitching. Cutting completing it already returns it to the Filing Incharge (`testPrintReturn`).
- At Cutting, a test print's button now reads "Send to Designing" instead of "Send to Stitching".

## Outcome

- ✅ Impact: the button says where the sample really goes.
- 🧪 Tests: typecheck clean.
- 📁 Files: work-actions.ts.
- 🔁 Next prompts: browser check.
- 🧠 Reflection: the label is derived from the same rule the server uses.
