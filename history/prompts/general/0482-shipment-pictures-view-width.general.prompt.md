---
id: 0482
title: Shipment pictures and view panel width
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "db", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/shipment.ts
 - drizzle/0083_shipment_box_image.sql
 - src/lib/requests/shipments.ts
 - src/components/work/Shipments.tsx
 - src/components/admin/AdminList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - drizzle-kit migrate (applied)
---

## Prompt

shipment picture or box image , ye db me cols hen na ?? me add krwaun gi inhen bd me , or ye admin dekh bhi sken to kahn dekhe ga ? side bar open krne pr ? or view ki sidebar wese hi aye jese or dept me he , bht wide ho rhi he ye , hn add ki side bar wide h aye jese he

## Response snapshot

shipment.photo existed; added shipment.box_image (migration 0083). An opened shipment shows "Shipment picture" and "Box image" boxes (picture opens full size; "Not added yet" until added). Opened shipment panel back to the usual width; only the add form stays wide (AdminList `wide` can be a function of the open row).

## Outcome

- ✅ Impact: picture columns ready; Admin sees them in the opened shipment
- 🧪 Tests: tsc, eslint, migration
- 📁 Files: see list
- 🔁 Next prompts: picture upload step for the other user
- 🧠 Reflection: none
