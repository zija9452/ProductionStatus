---
id: 0605
title: Shipment report with date range
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "shipment", "admin", "excel", "print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/report-range.ts
 - src/lib/reports/shipment-report.ts
 - src/lib/reports/shipment-excel.ts
 - src/components/reports/ShipmentReport.tsx
 - src/app/(staff)/app/reports/page.tsx
 - src/app/(staff)/app/reports/shipments/page.tsx
 - src/app/(staff)/app/reports/actions.ts
 - src/app/api/reports/shipments/route.ts
 - src/lib/domain/nav.ts
 - src/components/ui/nav-icons.ts
 - src/components/ui/AppShell.tsx
 - src/lib/requests/shipments.ts
 - tests/unit/report-range.test.ts
 - tests/unit/nav.test.ts
tests:
 - npx tsc --noEmit (clean)
 - vitest tests/unit: 662 passed
 - DB check: category/style via source_item_id (BasketBall, Shorts / Crew Neck Jersey 1)
---

## Prompt

hn to reports chahiye he mjhe ek shipment ki report hogi , jis me tamam shipped kiye order hon ge cstomer and box wise , jis me order date , priority , order nmb , order type , order name , qty(shipped qty) , categories , products , style and cut , fabric , status (shipped) aye ga or heading me date | customer name | box # , next line headin me courier company name | tracking nmb , next line me , total qty in box :  | box weight : ye aye ga, thk he ? kia kro ge ?
(mid-turn) koi edge case ??
(answers) 1. ok , 2, date pr lge gi normal day ki , jese aj shipped hua tha kl hua tha , is trha se , 3. ok , 4. ok , 5. 5. ok , 6. 6. ok , edge cases : 1. yes 2. 2. yes , 3, ek me ek hi article hota he to aesa koi case nhi aye ga , 4. hn style hi he wo , style and cut heading dal dena us me style de dena , order type jo ho sb dikha dena , date : ok hn , yes , ok or aesi report k pdf nh dena jis me sal bhar ka data aye , kehna k excel le lo , data heavy ho jaye ga , purana prod or new customer ye meri smajh me nhi aya he

## Response snapshot

Built Admin → Reports → Shipment report at /app/reports/shipments: date presets (Today, Yesterday, Last 7 days, This month, Last month, Custom) on shipment date (Pakistan day), customer + courier filters, summary tiles, one section per box (date | customer | box #; courier | tracking #; total qty | weight) with the order table; status Shipped / Partially shipped from pieces shipped up to that box; order type = New/Add-on + Redo/Missing/Discounted. Excel (By box + All rows sheets) for any range; Print/PDF only up to 31 days, longer ranges show "take the Excel" and load 50 boxes at a time. Product/category/style come from the order's mockup article (source_item_id).
