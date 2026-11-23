---
id: 0500
title: Packed balance merge DB check
stage: misc
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["packing","shortfall","shipment","balance-qty","check"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (temp test tests/integration/zz-tmp-packed-balance.test.ts created, run, deleted)
tests:
 - temp vitest on dev DB inside one transaction, rolled back (pass)
---

## Prompt

hn check kr k result btana mjhe

## Response snapshot

Ran the case on dev DB with OR-1001-1 set to 10 pcs inside a rolled-back transaction, using the real mergeArrivals
and the shipment SQL/rules. Results: start Balance 10, Shortfall 2, Ready 8; after 4 shipped Balance 6, Shortfall 2,
Ready 4, stays at Packed; shipping 5 refused (only 4 ready); shortfall reaches Packed → merged, Balance 6, Shortfall 0,
Ready 6; shipping 6 → stage done, Balance 0. Verified DB unchanged afterwards (OR-1001-1 at packing, no temp rows).
