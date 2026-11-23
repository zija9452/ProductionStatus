---
id: 0546
title: Shortfall approve as side bar
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui","incharge"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SfTop.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

or order me send to printing k wakt side bar ati he , shortfll me pop up a rha he q ?

## Response snapshot

The shortfall's Approve used a Dialog (pop-up), while the order's step uses a SidePanel. Changed ApproveDialog to a SidePanel with Cancel and "Send to Printing" in the head bar, the same as the order's; the Machine field and warning stay. Type-check passes.

## Outcome

- Impact: Incharge gets the same side bar for shortfall approve as for an order.
- Tests: tsc clean; browser check pending.
- Files: src/components/work/SfTop.tsx
- Next prompts: owner browser check.
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
