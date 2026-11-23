---
id: 0608
title: Shipment PDF cells vertically centred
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
tests:
 - tests/unit/shipment-report-files.test.ts (4 passed); tsc clean; sample PDF checked
---

## Prompt

ok , heading uper niche se center kro , abhi uper hen isi trha contenniche ka

## Response snapshot

Added pdfmake `verticalAlignment: "middle"` to the box bands, column headings and every content cell; Excel rows vertical middle too. Sample PDF checked: headings and content now sit in the middle of their cells.
