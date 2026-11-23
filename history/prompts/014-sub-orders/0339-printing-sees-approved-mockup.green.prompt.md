---
id: 0339
title: Printing sees approved mockup
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","mockup","picture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

us approved test print k mockup ki jo main pic he wo show ho jaye printing me download k bd ek section me , ta k uneh dekh kr hi pta ho k kia print krna he
(after interrupting) bs approved mockup hi dikhe, test print or order me bhi

## Response snapshot

Printing's order panel: under the print files / Download, an "Approved mockup" section with the order article's
approved mockup main picture (PicBox, zoom), for the test print and the full order alike. The first (rejected) version
with the test print photo had already reached the file; removed it, one PrintGuide left.
