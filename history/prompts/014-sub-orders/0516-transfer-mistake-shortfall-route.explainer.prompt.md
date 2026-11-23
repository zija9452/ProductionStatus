---
id: 0516
title: Transfer mistake shortfall route
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","transfer","routing"]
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

Mistake department , ab mjhe btao transfer wali shortfall kahn girti he jis me transfer ki mistake ?

## Response snapshot

From defaultSendTo/redoAt (src/lib/domain/shortfall.ts): mistake Transfer → shortfall lands at Transfer, then
Cutting → Receiving → Stitching → Finishing → Packed (merge). Piece-by-piece form fixes it to Transfer; the
size/part form defaults to Transfer but allows Designing or any stage up to the current. Raised: if the transfer
ruins the print, a reprint is needed — should it go to Printing instead?
