---
id: 0613
title: Pending order list report
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "pending", "pdf", "excel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/pending-report.ts
 - src/lib/reports/pending-report.ts
 - src/lib/reports/pending-pdf.ts
 - src/lib/reports/pending-excel.ts
 - src/lib/reports/pdf-kit.ts (shared PDF look; shipment-pdf.ts now uses it)
 - src/lib/reports/order-sql.ts (shared article SQL)
 - src/app/api/reports/pending/route.ts
 - src/app/(staff)/app/reports/actions.ts
 - src/components/reports/ReportGenerator.tsx
 - src/lib/requests/shipments.ts (shippedSql exported)
 - tests/unit/pending-report.test.ts
tests:
 - vitest tests/unit: 671 passed; tsc + eslint clean; sample pending PDF checked
---

## Prompt

ok , ab pending order ki report wo hogi jo admin k pas se packed tk jitne bhi order hen wo sb hon ge pending report me , customer wise ,uper heading hogi pending order list , is k neeche ek or heading hogi , second heading k left side All pending quantity hogi (...) , isi second heading k right side pr date (current date + current time aye ga (...)) , (...) heading hogi customer ka nam , Qty (...) , is k neeche heading hogi order date , prioriry , deadline , order numb , order name, categories , products , style & cut , fabric , qty (...) , or in current dept qty (...) , or isi k child order ka status thk isi k neeche ayen k ye shortfall pr he ya confirmation pr or depart , thk he ?? (...) deadline k bd order type bhi dal dena (...)
(answers) 1,2,3, ok  , 4. hn ek ya all , ya kai customer select kr sken ,

## Response snapshot

Built the Pending order list: every order part not done/cancelled (incl. hold and with customer), pending = total − shipped; per customer (newest order first) a grey band "Name | Qty", columns Order date · Priority · Deadline · Order type · Order # · Order name · Categories · Products · Style & cut · Fabric · Qty · Current dept · Current dept qty; open shortfall/confirmation entries as shaded child rows (› code) with their qty and dept; whole-part confirmation shows "On confirmation · <holder>". Top: "PENDING ORDER LIST", then All pending quantity (orders) left and Generated date+time right. Generate dialog: Pending orders → All customers or choose one or more (search dropdown + chips) → Show PDF / Download Excel.
