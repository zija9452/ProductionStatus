---
id: 0694
title: Remove width height limit
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["width-height", "validation"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/admin/schemas.ts (meters: no 10 m cap; up to 999.999)
 - tests/unit/admin-schemas.test.ts
 - specs/017-customer-catalog/spec.md (FR-005)
tests:
 - admin-schemas.test.ts 16 passed; tsc clean
---

## Prompt

or flag a skta he , tm na rkho ye cheez

## Response snapshot

Removed the 10-meter cap on width and height, since a flag can be big. Any number in meters with up to 3 decimals is now accepted. The only ceiling left is the database column's 999.999 m, which no real piece reaches. An empty box is still allowed.

## Outcome

- ✅ Impact: big pieces such as flags can be entered
- 🧪 Tests: pass
- 📁 Files: 3
- 🔁 Next prompts: product cover/rename/delete placement; delete test data; commit/deploy
- 🧠 Reflection: I had made the limit up myself; I should not add limits the owner did not ask for

## Evaluation notes (flywheel)

- Failure modes observed: an invented business limit
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
