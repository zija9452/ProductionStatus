---
id: 0611
title: Report customer search dropdown
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "ui", "dropdown", "dummy-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/reports/ReportGenerator.tsx
 - src/components/ui/Dialog.tsx
 - dev DB: DUMMY seed (10 customers, 449 orders, 127 shipments) — see memory dummy-shipment-data
tests:
 - tsc + eslint clean; DB counts checked after seeding
---

## Prompt

daa do , 10 customer ka shippes hua va , entry kro dummy data ki , jldi , diff dates me , 100+ entries kr do , mjhe test krna he
(then) search customer me is trha ho jis trha mene style me dropdown dia he , dropdpwn best rhe ga na search wala?? is trha to kayi saray customer samne ajaye ge to confusion ho gi
(also earlier) remove the "Choose what to show…" line; remove quick date picks; default today

## Response snapshot

Seeded dev DB with DUMMY data (10 customers, 127 boxes 8 Sep–21 Nov, 449 orders, partials, rush/add-on/redo/discount mix); cleanup SQL saved in memory. Customer step now uses the Styles search dropdown (SelectOrCreate, pick only). Esc inside the dropdown no longer closes the whole pop-up.
