---
id: 0071
title: Fix panel stuck loading same request
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["bugfix","notifications","panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - temp checks: designer panel loader on the server (ok, 1.4 s, MR-1078 now with the designer); designer bell links render the page with the row (200)
 - tsc, eslint clean; vitest pass
---

## Prompt

designer k notification se kisi notification pr click krun to loadin dikha rha he q ? detail me dekho

## Response snapshot

Server side was fine (loader returned the request; bell pages rendered with the row). Client bug: opening the request that is already selected (bell link for the same code, or clicking the selected row) cleared the panel data while `sel` stayed the same, so the load effect never re-ran and the panel showed "Loading…" forever. Fix: only clear when it is another request; for the same one, bump the version to reload. Same fix for row clicks.

## Outcome

- Impact: bell clicks and row clicks always load the panel
- Tests: unit pass; server checks pass
- Files: WorkList.tsx
- Next prompts: browser check
- Reflection: clearing state that an effect depends on must also change the effect's inputs

## Evaluation notes (flywheel)

- Failure modes observed: stale-selection state bug
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
