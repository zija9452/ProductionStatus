---
id: 0175
title: Approved Rev stays in history, green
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

inrevision 1 ko approved kr dia to wo revesions seq removed hogya , whi rhe wo bhi

(mid-turn) light green or appproved likha ajaye us k right me

## Response snapshot

For approved articles, "Earlier revisions" now lists every revision, including the approved one (except = null when stage is approved). The approved Rev's group is light green (border-ok bg-ok-soft), with "✓ Approved" pushed to the right of its row. Every outcome pill now sits on the right.

## Outcome

- ✅ Impact: approved Rev keeps its place in the sequence and is easy to spot
- 🧪 Tests: tsc, eslint
- 📁 Files: ArticleRevisions.tsx
- 🔁 Next prompts: Admin changes the approved Rev
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
