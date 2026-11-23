---
id: 0171
title: Earlier revisions as tabs
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["revision-history","customer-portal","ui"]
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

or customer k pas is trha show ho k earlier revisions (revision count), jb is me click kro to rev 1,rev2 is k tabs ayen

## Response snapshot

ArticleHistory: summary always "Earlier revisions (N)" (also while the article is back in design); opened, a row of tabs Rev 1, Rev 2… (oldest to newest, newest selected) and only the picked revision's pictures, date/designer, outcome and change notes below. Same component on the staff panel, so staff get tabs too.

## Outcome

- ✅ Impact: compact revision history with tabs
- 🧪 Tests: tsc, eslint
- 📁 Files: ArticleRevisions.tsx
- 🔁 Next prompts: owner checks MR-1001 on the customer page
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
