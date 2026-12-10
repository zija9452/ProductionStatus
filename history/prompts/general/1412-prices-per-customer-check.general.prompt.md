---
id: 1412
title: Prices per customer check
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["prices", "catalog", "explainer"]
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

prices globally to nhi hen na ??

## Response snapshot

Confirmed: prices are per customer only. The single price table `price_row` (src/lib/db/schema/catalog.ts:248) has customer_id NOT NULL; one row per category + fabric with three quantity bands; no price column anywhere else (no global price). Set in Administration → Customer → Price list.

## Outcome

- ✅ Impact: question answered; no change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
