---
id: 0172
title: Earlier revisions as groups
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

or agr 8-10 rev ho jayen to ye tab bure lgen ge na , group wale tab bola tha jese earlier ka he

## Response snapshot

Replaced the Rev tabs (0171) with one collapsible group per revision inside "Earlier revisions (N)", like that box: summary row "▶ Rev 2 · 4 Nov · ↩ Changes asked", click to open its pictures and change notes. Newest first and open, others closed. Scales to many revisions.

## Outcome

- ✅ Impact: history stays tidy with 8-10 revisions
- 🧪 Tests: tsc, eslint
- 📁 Files: ArticleRevisions.tsx
- 🔁 Next prompts: owner checks it in the browser
- 🧠 Reflection: "group" meant nested collapsibles, not tabs

## Evaluation notes (flywheel)

- Failure modes observed: misread "tabs" as a tab bar
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
