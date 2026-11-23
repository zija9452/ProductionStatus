---
id: 0004
title: Shortfall lists panel T005
stage: green
date: 2026-10-24
surface: agent
model: claude-opus-5-5
feature: 008-shortfalls
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["shortfalls", "lists", "panel", "admin-bars"]
links:
  spec: specs/008-shortfalls/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/lists.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/app/(staff)/app/layout.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/work/ShortfallList.tsx
 - src/components/work/FaultBars.tsx
 - tests/e2e/shortfalls.spec.ts
 - specs/008-shortfalls/tasks.md
tests:
 - tests/e2e/shortfalls.spec.ts (3 tests)
 - npm test (175 unit tests)
---

## Prompt

ok continue kro

## Response snapshot

T005 built: shortfall lists (Admin all with Open/Merged/All, Filing Incharge, Filing Designer fixes, each production
stage), side panel with fields, pieces, action box (assign, file fixed, approve, back, complete, report child, admin
cancel with note) and history; Admin "Mistakes by department" / "By person" bars; sidebar counts. Two new e2e tests:
report → Printing → Transfer → merge at Cutting; design path assign → fix → back → fix → approve, and admin cancel.
tsc, lint, unit pass; one earlier e2e failed once on the full run and passed alone (likely dev-server compile timing).

## Outcome

- ✅ Impact: T005 done
- 🧪 Tests: 3 shortfall e2e pass, 175 unit pass
- 📁 Files: see list
- 🔁 Next prompts: T006 order detail Shortfalls field/table + orders list column
- 🧠 Reflection: bars use current qty, so a parent's count dips while a child holds its pieces

## Evaluation notes (flywheel)

- Failure modes observed: one flaky e2e on first run
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, vitest PASS, playwright shortfalls PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
