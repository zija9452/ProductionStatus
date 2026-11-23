---
id: 0173
title: Revision groups closed by default
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["revision-history","ui"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/requests/ArticleRevisions.tsx
tests:
  - npx tsc --noEmit (pass)
  - eslint ArticleRevisions.tsx (pass)
---

## Prompt

by default koi open na ho

## Response snapshot

Removed `open` from the newest revision group; every Rev group inside "Earlier revisions" starts closed.

## Outcome

- ✅ Impact: all revision groups closed by default
- 🧪 Tests: tsc, eslint
- 📁 Files: ArticleRevisions.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
