---
id: 0607
title: Shipment PDF in owner's grid format
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "shipment", "pdf", "format"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/shipment-pdf.ts
 - src/lib/reports/shipment-excel.ts
 - src/lib/domain/order-type-label.ts
 - tests/unit/shipment-report-files.test.ts
tests:
 - vitest tests/unit: 665 passed; tsc + eslint clean
 - sample PDF rendered and compared with the owner's photo
---

## Prompt

aesi report format nhi chahiye he , m format dia he aesi chahiye he report ye thori blur he , lkein jesa mene btaya he wesi he "C:\Users\Administrator\Downloads\WhatsApp Image 2026-11-21 at 4.01.17 PM.jpeg"

## Response snapshot

Rebuilt the PDF to the owner's printed format: no company header/summary; each box one bordered grid with three grey centred rows ("11/18/2026 | CUSTOMER | Box # 1", "Fedex | 880057938990", "Total Qty in Box: 64 | Box Weight: KG 24.25"), grey column headings, all cells bordered; box rows repeat on a page break; MM/DD/YYYY dates; order type "New Order"/"Add-on Order". Excel "By box" sheet the same (merged, centred, bordered).
