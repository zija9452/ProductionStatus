---
id: 0513
title: Mistake by from employees
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","employees","departments"]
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

or idhr jo employees a rhe hen wo dept se hi a rhe hen na employees ki

## Response snapshot

Yes: mistakeStaff (src/lib/requests/shortfalls.ts:85) reads the employee table from Administration → Departments,
active only, by the chosen department's key (Designing also team Filing), in their set order. Not login users.
Still waiting on yes for the Designing data fix.
