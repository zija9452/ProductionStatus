---
id: 0318
title: Order color type normal neon
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-wizard","color-type","migration","delete-request"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/request.ts
 - drizzle/0056_color_type.sql
 - drizzle/meta/_journal.json
 - src/lib/domain/order.ts
 - src/lib/requests/schemas.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/requests/OrderWizard.tsx
 - src/components/requests/OrderDetails.tsx
 - src/components/requests/OrderGroup.tsx
 - src/lib/requests/queries.ts
 - src/lib/requests/excel.ts
 - tests/unit/excel.test.ts
tests:
 - npx vitest run tests/unit (427 passed after excel test update)
 - npx tsc --noEmit (pass)
---

## Prompt

OR-1003-1 ise delete kr do order ko again order dun gi me , or order k form me fabric k bd color type bhi puchna he , jis me normal / neon hon ge , normal by default hoga

## Response snapshot

Color type: request_item.color_type (migration 0056, default normal); "Colors" select (Normal / Neon) after Fabric
per article; shown in review, staff order details, order group and Excel "Order info" (new Colors column).
OR-1003-1 (only part of OR-1003, 1 sheet, MR-1003 untouched) listed for delete; waiting for the owner's yes.
