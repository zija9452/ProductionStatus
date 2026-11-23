---
id: 0288
title: Remove Original link from galleries
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["watermark","staff","revert"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/Gallery.tsx
 - src/components/work/WorkList.tsx
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/work-actions.ts
tests:
 - npx tsc --noEmit
 - npx eslint (changed files)
---

## Prompt

⬇ Original ye q likha  rha he
hata do

## Response snapshot

Explained the link (clean picture for Admin/designer); owner chose removal. Removed the link and the `original` / `originals` plumbing; everyone gets only banded mockup pictures.

## Outcome

- ✅ Impact: no clean copy in the app
- 🧪 Tests: tsc/eslint clean
- 📁 Files: 4
- 🔁 Next prompts: none
- 🧠 Reflection: owner prefers fewer choices

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
