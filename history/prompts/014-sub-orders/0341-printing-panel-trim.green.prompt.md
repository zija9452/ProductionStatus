---
id: 0341
title: Printing panel trim
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","panel"]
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

approved mockup ki puri width nhi askti ?
Customer files · 0 / History · 6 steps · sent back 0× ye bhi na aye printing k pas

## Response snapshot

Approved mockup for Printing is now a full-width image at its own shape (max 80vh), click opens the viewer (PicBox
was square). "Customer files" and "History" sections are not shown to Printing.
