---
id: 0561
title: Order code normal in side panel
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

OR-1003-2 ye order id ki val bold ki hui he sb jga ??

hn side panel me hi normal kr do

## Response snapshot

Listed where the order number is bold (list code columns, order panel) and where not (shortfall list's Order # column, shortfall panel). Made the "Order #" value normal weight in the order side panel (WorkList.tsx:442 Transfer/Cutting fields, :755 main panel), keeping the green mono style.

## Outcome

- Impact: order number in side panels no longer bold.
- Tests: tsc clean.
- Files: src/components/work/WorkList.tsx
- Next prompts: none
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
