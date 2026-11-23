---
id: 0473
title: Master create order with step dates
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "order", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/master-order.ts
 - src/lib/requests/master-order.ts
 - src/app/(staff)/app/shipment-actions.ts
 - src/components/work/MasterOrderForm.tsx
 - src/components/work/Shipments.tsx
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/AdminList.tsx
 - src/components/ui/DataTable.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - tests/unit/master-order.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run tests/unit (462 pass)
---

## Prompt

date to hoti he na , cutting date , stitching date

(mid-turn) ye bhi side bar se hi open ho  or shipment ki sidear or wide ho

## Response snapshot

Built Admin-only "+ Create order" in the Shipment items Order ref search list: a wide sidebar from the right with Order (name, priority, deadline, compensation/discount, notes), Article (product, name, fabric, colors, sizes+qty), Designing (designer, print machine), Printing (machine #, operator, ink, print size, paper brand/size/GSM), Transfer (shrinked, TP checked, temp, speed, machine), and a date per step (Designing → Packed; Printing/Transfer skipped for cut-straight products). Dates must follow the steps, none in the future. Saved as OR-n-1 at Packed with print_run/transfer_run rows and one "<Stage> completed" history row per step at its date; then chosen in the shipment. Shipment panel wider (56vw); Create order and Create courier open as wide right sidebars. Admin can pick any client.

## Outcome

- ✅ Impact: orders made before can be entered and shipped
- 🧪 Tests: tsc, eslint, unit tests (new master-order date tests)
- 📁 Files: see list
- 🔁 Next prompts: owner browser check; confirm Admin-only and optional sections
- 🧠 Reflection: went with the recommended defaults since the owner didn't answer the two questions
