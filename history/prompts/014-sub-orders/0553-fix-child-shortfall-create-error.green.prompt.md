---
id: 0553
title: Fix child shortfall create error
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","bug","validation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShortfallForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

OR-1001-2-S2 · OR-1001-2 · ss sports
Check the shortfall details and try again. ye a rha he

## Response snapshot

The input check failed: the child form sent the parent's part "Front, Back", but the input allows only one part name or "". The server takes size and part from the parent for a child anyway, so the form now sends size "" and part "". Checked validateReport: it uses the parent's values, so it passes.

## Outcome

- Impact: creating a shortfall on a shortfall no longer fails on multi-part pieces.
- Tests: tsc and eslint clean; owner to retry in the browser.
- Files: src/components/work/ShortfallForm.tsx
- Next prompts: none
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
