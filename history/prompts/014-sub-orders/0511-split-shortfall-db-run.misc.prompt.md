---
id: 0511
title: Split shortfall DB run
stage: misc
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","child","merge","check"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (temp test tests/integration/zz-tmp-split-sf.test.ts created, run, deleted)
tests:
 - temp vitest on dev DB, two rolled-back transactions (pass)
---

## Prompt

code chla kr result btao

## Response snapshot

Ran on OR-1001-2 in rolled-back transactions: real mergeArrivals; child creation with reportShortfall's steps via
remainingPieces. S1 2 pcs → S2 takes A: S1 open 1 (B), S2 open 1 (A), order Shortfall 2. Case A: S2 meets S1 at
Stitching → S2 merged, S1 2 pcs; S1 at Packed → merged, order 0. Case B: S1 reaches Packed first → S1 merged (1),
order 1; S2 at Packed → merged, order 0. DB checked unchanged afterwards.
