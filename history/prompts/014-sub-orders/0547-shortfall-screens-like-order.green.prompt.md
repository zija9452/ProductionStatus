---
id: 0547
title: Shortfall screens like order
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui","incharge","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SfTop.tsx
 - src/components/work/ProduceTop.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

bht changes a rhi hen , dekh kr btao k aesa q he ? still change q he ??

hn , whi sode use krn th a, lekin ise logic db me agy data to merge nhi hoga ??

ok , then hn screen wala hissa mjhe sb dept me order wala hi chahiye he shortfall ka , just like ye aesi changes jo tm ne btayi ,

kia krhre ho , ? kia plan he ??,

## Response snapshot

Cause: shortfall buttons/panels (SfTop) were rebuilt separately from the order's (ProduceTop, QuickForward, StageTop), so they drifted. Data stays separate: only the screen is shared, each saves through its own action. Changes: Incharge "Send To Production" side bar (MachinePick shared and required, Back to Designer inside with required note), "Assign To..." side bar like the order's, stage buttons at the order's height and "Send To Transfer..." label, Report shortfall form inPanel. Cancel shortfall (Admin only) stays a small pop-up. Not done: Cutting route for shortfalls (needs a server change) and the Finishing Y/N check.

## Outcome

- Impact: Shortfall screens match the order's in every department except Cutting route and Finishing check.
- Tests: tsc and eslint clean; browser check pending.
- Files: SfTop.tsx, ProduceTop.tsx (MachinePick takes a plain shape)
- Next prompts: owner decision on Cutting route and Finishing check for shortfalls.
- Reflection: shared UI pieces prevent drift.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
