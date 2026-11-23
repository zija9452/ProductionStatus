---
id: 0550
title: Child shortfall form like order
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","form","ui"]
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

shortfall ki jo shortfall create hoti he , us ki ui bhi same kro order ki trha

## Response snapshot

The report form on a shortfall used the old 4-step boxed layout with chips. Replaced it with ChildForm in the order's PieceForm look: "1 · Mistake department" (departments up to this stage, as on the order), "2 · Which pieces?" as a table of the parent's pieces (#, Size, Piece, Parts, Qty) with a tick per line and a quantity when a line is more than one piece (or "How many?" for plain pieces), "3 · Reason", then Create / Cancel. The request sent to the server is the same as before. Removed the dead step code and unused helpers.

## Outcome

- Impact: reporting on a shortfall looks like reporting on an order.
- Tests: tsc and eslint clean; browser check pending.
- Files: src/components/work/ShortfallForm.tsx
- Next prompts: none
- Reflection: mistake departments now limited to this stage and before (a later one failed on the server anyway).

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
