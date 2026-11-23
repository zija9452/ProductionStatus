---
id: 0517
title: Shortfall redo Printing or Incharge
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","routing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shortfall.ts
 - src/lib/requests/shortfalls.ts
 - src/components/work/ShortfallForm.tsx
 - tests/unit/shortfall.test.ts
tests:
 - npx vitest run tests/unit/shortfall.test.ts (29 passed)
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

nhi , agr se designing ki mistake hogi to shorfatll is k incharge k pas jaye gi , is k ilawa agr koi or shortfall hogi to printing k pas jaye gi direct

## Response snapshot

redoAt(dept): Designing → designing (Filing Incharge), every other → printing; defaultSendTo removed. reportShortfall
sets sendTo from the mistake department on the server for both forms (child shortfalls too). The size/part form's
"Send to redo" dropdown removed; step 4 now reads "Redo at Printing / Filing Incharge" with the Note. Unit tests
updated. Raised edge: plain (unprinted) articles would also go to Printing.
