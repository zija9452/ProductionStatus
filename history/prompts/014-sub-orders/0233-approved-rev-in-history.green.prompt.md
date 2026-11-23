---
id: 0233
title: Approved Rev in earlier revisions
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","customer","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TestPrintCard.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

earlier revision me wo bhi show ho jo choose kia bs us pr approved likha ajaye , jese mockup me hota he

## Response snapshot

- Once a test print is approved, "Earlier revisions" lists every Rev, including the approved one. The approved Rev is light green with "✓ Approved", as on a mockup (ArticleHistory with except=null).
- No approve buttons show after approval.

## Outcome

- ✅ Impact: the revision list matches the mockup.
- 🧪 Tests: typecheck clean.
- 📁 Files: TestPrintCard.tsx.
- 🔁 Next prompts: browser check; commit.
- 🧠 Reflection: one-line change in which rounds are listed.
