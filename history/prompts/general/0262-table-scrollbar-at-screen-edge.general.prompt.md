---
id: 0262
title: Table scrollbar at screen edge
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","data-table"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
tests:
 - tsc, eslint
---

## Prompt

or neecheaye gi thori

## Response snapshot

List box now runs to the very bottom of the screen: height = screen bottom - its top, with a negative bottom margin equal to the page padding (22px, 8px on phones) so the page does not scroll. Scroll bar sits at the screen edge.

## Outcome

- ✅ Impact: bar ~22px lower, at the edge
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none

## Follow-up prompt

order name ko double do

## Follow-up response

Work list "Order name" column: min width 260px (about double), long names up to 400px (was cut at 200px). File: src/components/work/WorkList.tsx.

## Follow-up prompt

32 kr do 40 ki jga

## Follow-up response

Column gap 40px → 32px: DataTable cells px-5 → px-4 (16px each side).

## Follow-up prompt

mtlb order name ko mene kaha tha k double kr do us ka akha he 1.5 kr do , double bht zyada ho rha he , or 32 kia kiya he ise revert kr do

## Follow-up response

Column gap reverted to 40px (px-5). Order name column 1.5× instead of double: min 195px (was 260), long names up to 300px.
