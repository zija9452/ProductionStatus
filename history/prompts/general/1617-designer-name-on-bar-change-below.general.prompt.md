---
id: 1617
title: Designer name on bar, change below
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["mockup","sample","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/RevisionReview.tsx
tests:
 - none
---

## Prompt

👤 With Aqsa designer nam to top pr hi rhe na , assign k bd

(mid-turn) change designer neeche a jaye

## Response snapshot

Article card (mockups and samples): not assigned → "➤ Assign To…" on the bar, "Not assigned yet" (Admin: "Goes to the Mockup Incharge…") on the line below; assigned → "👤 With <designer>" on the bar, "↻ Change designer" on the line below.

## Outcome

- Impact: name on top, change button below
- Tests: tsc PASS, eslint PASS
- Files: RevisionReview.tsx
- Next prompts: Make sample order
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
