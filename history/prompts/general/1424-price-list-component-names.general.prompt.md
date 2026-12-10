---
id: 1424
title: Price list component names
stage: explainer
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["price-list", "components", "explain"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

is k component ka nam price he ya data ?

## Response

Both: the price list is built from Price* components (PriceAdmin, PriceSheetHead, PriceLines, PriceSheetButton, portal PriceList, priceListPdf) on top of shared ones (AdminList, DataTable). DataTable is the general table used by every Admin list; with `grid` and `groupOf` it draws the price sheet.

## Outcome

- ✅ Impact: question answered
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none

mbl pr font kia hota he , price list me wo rkho na ui pr , or logo center me q he , side me hi rhe font chota kr do

Response: phones use the app tables size: cells 13px, fabric line 12px, headers 12px; logo stays on the left on phones (no longer centred above), title 14px on one line. Staff and portal; no side scroll at 390px.

fabric ka alg col hi do , font chota kr do na
make font more smaller

Response: phones show Fabric in its own column again (no fold under Item; DataTable headClassName removed as unused); phone text smaller: cells 11px, headers 9.5px, Single Piece/Kit rows 11.5px, title 13px, cell padding 6px. Staff and portal; no side scroll at 390/360.
