---
id: 1624
title: Sample missing order place button
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","order","bug"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/RevisionReview.tsx
 - src/components/work/SampleDecision.tsx
 - src/app/(staff)/app/work-actions.ts
tests:
 - none
---

## Prompt

2 mockup the na , order ke ka bna he , ek or kahn gya ?

## Response snapshot

SR-00003: Shorts approved 15:18 with the first "Approve design" (direct, before the sizes/fabric pop-up) so no order; Jersey approved 15:38 with the pop-up → SR-00003-1 (now at Transfer). Added "Place sample order" on an approved sample article without an order (same pop-up, title "Place sample order"); the server skips the approval when already approved and refuses a second order for the same article. Removed the direct approve option from reviewArticles so no article can be approved without its order again.

## Outcome

- Impact: Shorts can get its order SR-00003-2; no duplicates
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: none
- Reflection: when a step changes, check items done with the old step

## Evaluation notes (flywheel)

- Failure modes observed: article approved under an earlier version had no order
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
