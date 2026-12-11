---
id: 1538
title: Fabric GSM split and sort
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric","gsm","data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none (database only)
tests:
  - database check of names, GSM and order
---

## Prompt

hn

## Response snapshot

In one transaction: moved GSM out of 5 names (Polyzone 130, Soft Hand 240, Soft Hand 200, Rib Stock 145, Soft Speedo 200) into the GSM field, and renumbered all 91 fabrics A–Z by name then GSM (no GSM first). Verified 91 fabrics, 5 with GSM, variants now adjacent.

## Outcome

- Impact: fabric list matches the app's Name + GSM format
- Tests: DB check
- Files: none
- Next prompts: add GSM to the other 86 when editing
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
