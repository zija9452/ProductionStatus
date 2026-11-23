---
id: 0515
title: Shortfall dept chips larger
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShortfallForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/work/ShortfallForm.tsx (pass)
---

## Prompt

ye box zara baray kro dept wale

## Response snapshot

Chips got a `large` option (px-5 py-2.5, 15px text, gap-2); used for Mistake department and Person in both shortfall
forms (by size/part and piece-by-piece). Other chips unchanged.
