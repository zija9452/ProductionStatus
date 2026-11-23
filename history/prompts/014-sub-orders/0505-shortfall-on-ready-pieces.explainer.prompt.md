---
id: 0505
title: Shortfall on ready pieces
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","packing","shipment","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shipments.ts
 - src/lib/requests/queries.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/lib/requests/shipments.ts (pass)
---

## Prompt

, hn agr ready piece ki again shortfall bnti he , to kia hoga ? all depts me

## Response snapshot

Found a child shortfall takes its pieces out of its parent (reportShortfall/remainingPieces), so open shortfalls never
overlap. Reverted the 0504 sfOpenQty change (it would undercount) and fixed Shipment's shortfallSql, which skipped an
open child under an open parent and so showed too many ready pieces. Explained: a shortfall can be reported only by the
stage where the order is; pieces already in an open shortfall cannot be picked again; a merged piece can get a new
shortfall. At Packed: Ready −n, Shortfall +n, Balance same; it goes back to the redo dept and merges again at Packed.
Edge found: the report form does not subtract shipped pieces, so Packing could report on a shipped piece; suggested
limiting it to ready pieces. Not built.
