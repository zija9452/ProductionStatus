---
id: 0294
title: Revert card buttons to the right
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","buttons","revert"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/ArticleDecide.tsx
 - src/components/work/RevisionReview.tsx
 - src/components/requests/TestPrintCard.tsx
tests:
 - npx tsc --noEmit
---

## Prompt

nhi revert kr do , right pr hi thk tha

## Response snapshot

Reverted 0293: all article-card button rows back to the right with their original order. Chat drawer push (0292) kept.

## Outcome

- ✅ Impact: buttons as before
- 🧪 Tests: tsc clean
- 📁 Files: 3
- 🔁 Next prompts: none
- 🧠 Reflection: owner prefers right-aligned card actions

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
