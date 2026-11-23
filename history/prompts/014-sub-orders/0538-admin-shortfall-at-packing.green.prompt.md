---
id: 0538
title: Admin shortfall at Packing
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","packing","admin","shipment"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/production.ts
 - src/lib/requests/shipments.ts
 - src/lib/requests/shortfalls.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/ShortfallForm.tsx
 - src/components/work/ShortfallCreate.tsx
 - tests/unit/shortfall.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - npx vitest run (600 passed)
 - read-only DB check: OR-1001-1 at Packing total 19, shipped 10, ready 9
---

## Prompt

ok

## Response snapshot

adminReportsShortfalls = stages + Packing (Packing department still has no button). Admin's Create shortfall lists
orders Printing to Packing; at Packing the form shows "N pieces not shipped yet" and blocks ticking more; server locks
the order row and checks qty <= total - shipped - open shortfall inside the transaction (readyPiecesLocked), same
lock as createShipment. Unit test added.
