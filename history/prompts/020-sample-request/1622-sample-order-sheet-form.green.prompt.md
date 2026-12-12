---
id: 1622
title: Sample order uses order sheet form
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","order","sheet"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/SampleDecision.tsx
tests:
 - none
---

## Prompt

Approve design · sample order
✕
Jersey · Basketball V-Neck Neck

Fabric

Mesh 280 GSM
Color type

Normal
Pieces per size
e.g. 1 in M

 piece kese dun ? size ??size hm kitne bhi de kte hen na , ye bhi order sheet ki trha chle ga , same shortfall bn skti he is me bhi , to ab ?

## Response snapshot

The size boxes came from Administration's size list, which is empty (garment_size has no rows), so nothing showed. Replaced them with the order wizard's own SheetForm (Size, Qty, names/numbers, + More columns, free sizes with suggestions, pieces total). The server drops empty rows, needs a size and Qty on every row, and saves it like an order's "Filled online" sheet: one row per piece (expandRows) for production and shortfalls, the sheet as given, sizes from sizeCounts, estimate from that sheet.

## Outcome

- Impact: sample order sheet = order sheet; any sizes; shortfalls as on orders
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: Excel upload for samples if wanted; invoice/reports
- Reflection: reuse the order's own sheet form instead of a new size grid

## Evaluation notes (flywheel)

- Failure modes observed: depended on an empty master list
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
