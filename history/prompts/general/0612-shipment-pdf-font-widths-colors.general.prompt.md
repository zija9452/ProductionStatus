---
id: 0612
title: Shipment PDF font, widths, colors
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "pdf", "format"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/shipment-pdf.ts
 - src/lib/reports/shipment-excel.ts
 - src/components/reports/ReportGenerator.tsx (customer field full width)
tests:
 - tests/unit/shipment-report-files.test.ts (4 passed); tsc + eslint clean; sample PDF checked
---

## Prompt

ye search customer ka full width le
report me font chota kro , or heading ka bg  order date or order name jo hen is line k bg ko slightly dark kro ,
(mid-turn) order name ki width or zyada do ,
(mid-turn) or font color black rkha he na ??? light greay or greay me to nhi he na ?
(mid-turn) page nmb thk tha , use wese hi rehne do

## Response snapshot

Customer search field full width. PDF: smaller fonts (box lines 9/8, table 6.5), column-heading row darker (#c9c9c9, box lines stay #d9d9d9; Excel the same), Order name takes all spare width (Style fixed 88), report text pure black, page number left grey as asked. Also fixed a box heading left alone at a page end (keepWithHeaderRows).
