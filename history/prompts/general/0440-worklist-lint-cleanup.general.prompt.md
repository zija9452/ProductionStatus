---
id: 0440
title: WorkList lint cleanup
stage: refactor
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["cleanup", "lint"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (whole project, no warnings)
---

## Prompt

hn kr do clean

## Response snapshot

Removed the leftovers of the old inbox reason chips: the REASONS array (now just the ReasonKey union type it was used for) and the unused `byReason` prop of WorkList (and its use on the staff page). Whole-project eslint now reports nothing.

## Outcome

- ✅ Impact: lint clean
- 🧪 Tests: tsc + full eslint clean
- 📁 Files: WorkList.tsx, [[...page]]/page.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: no behaviour change

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
