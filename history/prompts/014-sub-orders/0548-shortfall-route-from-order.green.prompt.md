---
id: 0548
title: Shortfall route taken from order
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","route","cutting","incharge"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shortfalls.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/SfTop.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

nhi a rha he shortfall me printing cutting ka option yr ? kia render nhi hua he ?

aesa nhi possible k wo catch kr le , jese order gya tha ?? auto , hmy dena na pry ? aesa hi ho rha he ?

## Response snapshot

Not a render issue: the option had not been built. First added a Printing/Cutting radio; on the follow-up, replaced it with an automatic route: new `shortfallRoute(shortfallId)` reads the order article's `requestItem.route`; the Incharge's approve sends to Cutting when the order article went straight to Cutting, else Printing. The panel says "Goes to X, as the order did"; the machine is asked only for Printing.

## Outcome

- Impact: Incharge does not choose; shortfall follows the order article's route.
- Tests: tsc and eslint clean; browser check pending.
- Files: shortfalls.ts, shortfall-actions.ts, SfTop.tsx
- Next prompts: Finishing Y/N check for shortfalls (pending decision).
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
