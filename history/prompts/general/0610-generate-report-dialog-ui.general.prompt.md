---
id: 0610
title: Generate report dialog roomy UI
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "ui", "dialog"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/reports/ReportGenerator.tsx
 - src/components/ui/Dialog.tsx (wide="xl")
 - src/lib/domain/report-range.ts (quickRanges)
 - tests/unit/report-range.test.ts
tests:
 - vitest tests/unit: 666 passed; tsc + eslint clean
---

## Prompt

or generate report ki pop ka ui better kro , bht acha khula khula padding zyada k sb sajh aye , or bht advance ux friendly
(mid-turn) · Output PDF preview Excel download ye remove kro , or dono button do niche cancel ka na do , uper cross he na , wo kafi he

## Response snapshot

Rebuilt the Generate report pop-up: 880px roomy dialog, numbered steps with ✓ when done (later steps greyed until ready); report as big tiles; date quick picks (Today, Yesterday, Last 7 days, This month, Last month) filling From/To; customers as searchable tiles with count hint; boxes list with All toggle, search, "x of y picked"; Output step removed; sticky bottom bar with the choice summary and two buttons, Download Excel and Show PDF (PDF off over 31 days); no Cancel (✕ on top).
