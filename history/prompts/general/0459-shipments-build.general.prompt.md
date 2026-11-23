---
id: 0459
title: Shipments page couriers and dispatch
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "couriers", "db"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/shipment.ts
 - src/lib/db/schema/index.ts
 - drizzle/0080_shipments.sql
 - src/lib/requests/shipments.ts
 - src/app/(staff)/app/shipment-actions.ts
 - src/components/work/Shipments.tsx
 - src/components/admin/CouriersAdmin.tsx
 - src/components/requests/Dispatches.tsx
 - src/components/requests/OrderGroup.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/app/(portal)/portal/[tab]/[code]/page.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/lib/domain/nav.ts
 - src/lib/domain/notifications.ts
 - src/lib/requests/customer-view.ts
 - src/lib/requests/workflow.ts
 - tests/unit/nav.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run tests/unit (pass after nav test update)
---

## Prompt

C:\Users\Administrator\Pictures\Screenshots\Screenshot (26).png , hn couriers add krne ka dena he option , or ye by default add kr dena

(mid-turn) default nhi yr , mtlb k bs db me add kr dena tm

## Response snapshot

Built: courier/shipment/shipment_item tables (migration 0080, SH-1001 sequence, photo column without UI); couriers UPS, Fedex, DHL, Skynet, DHL Linker inserted as DB rows only (no code defaults). Admin → Production → Couriers (Machines pattern). Shipment role sidebar = Shipments page (also Admin Production → Shipment): list + "+ Shipment" side panel (client, auto ID, date, courier, tracking, Box #, weight, orders). "+ New" after client chosen: Order ref (ready qty), Is partial N/Y (N = ready qty locked, Y = editable with error over ready), shortfall note; same order merges. Save = dispatched: rows locked, ready recounted, fully shipped parts → done, history Dispatched / Partially dispatched with qty·courier·tracking·SH note; customer bell + order pages show each shipment with tracking. Add-on previous order counts partly shipped orders.

## Outcome

- ✅ Impact: Shipment flow built end to end
- 🧪 Tests: tsc, eslint, unit tests pass; browser check pending
- 📁 Files: see list
- 🔁 Next prompts: owner browser test; Packing list could show shipped/left qty
- 🧠 Reflection: s3 opens inline in the panel, not a second drawer
