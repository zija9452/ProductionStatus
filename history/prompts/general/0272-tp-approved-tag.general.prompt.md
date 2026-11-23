---
id: 0272
title: TP approved tag
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - tsc, eslint
---

## Prompt

or jah tets print likha ata tha ,likha ajaye TP approve sor tets print approved

## Response snapshot

Type tag (list Type column and panel Type row): orange "TEST PRINT" shows during the test print; once approved it is now a green "TP APPROVED" tag instead of disappearing.

## Outcome

- ✅ Impact: approved test print visible at a glance
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none

## Follow-up prompt

agy na jaye ye tp approved , printing me bhi na ho ,

## Follow-up response

"TP APPROVED" tag only while the order is with Admin, the Filing Incharge or the designer; gone once it moves on to Printing and the later stages.
