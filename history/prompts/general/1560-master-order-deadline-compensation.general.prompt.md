---
id: 1560
title: Admin order deadline and compensation
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["master-order","deadline","compensation","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

luorescentor ye jo admin order create krta he , is me deadline wo set kr deta he usi wakt ? hen na ? or compensation ? ye ?

## Response snapshot

Confirmed from src/components/work/MasterOrderForm.tsx: when Admin creates an order, the Deadline (optional date) and Compensation (None/Redo/Missing/Discounted, with Discount type and amount for Discounted) are set at that moment, in the first part of the form. They are saved on the order (src/lib/requests/master-order.ts:87-89) and show in All Orders. No deadline is set if it is left empty.

## Outcome

- Impact: explanation only
- Tests: none
- Files: none
- Next prompts: none
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
