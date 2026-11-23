---
id: 0003
title: Shortfall report form T004
stage: green
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: 008-shortfalls
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["shortfalls", "ui", "form"]
links:
  spec: specs/008-shortfalls/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShortfallForm.tsx
 - src/components/work/ActionBox.tsx
 - src/app/(staff)/app/shortfall-actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/shortfalls.ts
 - tests/e2e/shortfalls.spec.ts
 - specs/008-shortfalls/tasks.md
tests:
 - tests/e2e/shortfalls.spec.ts (pass)
 - tests/e2e/production.spec.ts (2 pass)
 - vitest 175 pass
---

## Prompt

yes

## Response snapshot

Built the 4-step Report shortfall form (prototype sfForm) inside the stage action box: mistake department + real staff
person chips, article / size / part chips, piece selection with ×N quantities or "How many?" for plain pieces, redo
department and note, red summary, Create shortfall. Pieces already in an open shortfall are not offered again. Action
box shows "N open shortfalls · X pcs" quote. Form takes parentCode for child reports (used from the shortfall panel in
T005). E2E for reporting at Cutting passes; production e2e still passes.

## Outcome

- ✅ Impact: T004 done
- 🧪 Tests: e2e shortfalls 1/1, production 2/2, vitest 175/175; tsc and eslint clean
- 📁 Files: see list
- 🔁 Next prompts: T005 shortfall lists, panel, actions, admin bars
- 🧠 Reflection: back label is "07" when the sheet has no Back Name; test expectation fixed

## Evaluation notes (flywheel)

- Failure modes observed: one wrong test expectation (fixed)
- Graders run and results (PASS/FAIL): playwright PASS, vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
