---
id: 0442
title: Designer machine auto-select and ref warning
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["machines", "test-print", "addon", "warnings"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/PrintRunForm.tsx
 - src/components/work/ActionBox.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (462 passed)
---

## Prompt

isi trha jis trha test print k bd usi k orer k wakt auto slect ati he machine designe rk pas , to us k pas bh neeche isi trha ref a jaye agr koi or select kren to , wrna auto sleect hi aye jese , aesa hi he na ?? or addon me bhi aesa hi ho , kia hoga ?

## Response snapshot

Explained: the full order after a test print already pre-selects the machine (same order keeps it) but had no warning; an add-on (a new order) started at "Not chosen". Added StaffDetail.machineRef (test print's print-run machine, or the add-on's earlier order's machine via previousOrder, which now also returns `machine`). Designer's Submit: machine pre-selected from the order, else last time's; a different choice shows "⚠ Test print used: …" / "⚠ Last time (OR-…) used: …" under it. Checker/Incharge machine field: same warning, and Choose starts at last time's machine. Warn gained a className prop.

## Outcome

- ✅ Impact: same machine by default, warned when changed, for test print and add-on
- 🧪 Tests: tsc, eslint, vitest pass; browser check pending
- 📁 Files: listed above
- 🔁 Next prompts: owner check on an add-on order
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
