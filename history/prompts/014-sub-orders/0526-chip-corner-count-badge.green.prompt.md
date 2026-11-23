---
id: 0526
title: Chip corner count badge
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","chips","counts"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/ListControls.tsx
tests:
 - npx tsc --noEmit
 - npx eslint src/components/ui/ListControls.tsx
---

## Prompt

zero ho to counting na aye , lekin agar x=counting ho to chip k top right pr half in and half out ho nmb aye

## Response snapshot

FilterChips: no count at 0; a count above 0 is a round badge on the chip's top-right corner, half out
(absolute, translate 50%), dark ink (red for alert/Shortfall), with a ring in the page color so it reads over the
border. Row got top/right padding and wider gaps so badges are not clipped or overlapping; count in aria-label.
