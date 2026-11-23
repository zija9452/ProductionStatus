---
id: 0369
title: Panel Rev per article lines
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 015-revision-cleanup
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup","panel","ui"]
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

Rev
Article 1 (0), Article 2 (0) is ki ui bhisent back ki trha kro side panel ki

## Response snapshot

Side panel "Rev" field for article-wise mockups now shows one line per article ("A1 · Rev 0"), same look as Sent back.

## Outcome

- ✅ Impact: consistent panel lines
- 🧪 Tests: tsc + eslint clean
- 📁 Files: WorkList.tsx
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
