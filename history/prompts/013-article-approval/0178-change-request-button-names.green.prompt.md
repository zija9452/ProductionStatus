---
id: 0178
title: Change request button names
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["change-request","ui"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/requests/ArticleDecide.tsx
tests:
  - npx tsc --noEmit (pass)
---

## Prompt

req change or approve req aye gi kahn se ?? approve rev 3 req , ye button name kro us ka approval wale ka

## Response snapshot

Explained where the buttons are: on an approved article, open "Earlier revisions", then open a Rev's row; the buttons are at the bottom of that row. Renamed them to "Request a change · Rev N" and "Request approval · Rev N" (was "Approve Rev N instead").

## Outcome

- ✅ Impact: clearer button names
- 🧪 Tests: tsc
- 📁 Files: ArticleDecide.tsx
- 🔁 Next prompts: maybe also put the buttons on the approved card itself
- 🧠 Reflection: buttons two clicks deep are hard to find

## Evaluation notes (flywheel)

- Failure modes observed: discoverability
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
