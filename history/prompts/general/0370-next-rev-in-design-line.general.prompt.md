---
id: 0370
title: Next Rev in design line
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 015-revision-cleanup
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup","panel","revisions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - tsc + eslint clean
---

## Prompt

hn

(context: to jese hi back ki chanes btayi jati hen nmb brh jata he ,isi trha rev me q nhi hota ?? — offered "A1 · Rev 0 → Rev 1 (in design)")

## Response snapshot

Side panel Rev line shows "A1 · Rev 0 → Rev 1 (in design)" as soon as the customer asked for changes (next version
differs from current, article not approved); after the designer submits it is just "A1 · Rev 1".

## Outcome

- ✅ Impact: next Rev visible immediately
- 🧪 Tests: tsc + eslint clean
- 📁 Files: WorkList.tsx
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
