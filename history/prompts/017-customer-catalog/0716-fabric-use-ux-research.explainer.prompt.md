---
id: 0716
title: Fabric use UX research
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "ux", "research"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (web research)
tests:
 - none
---

## Prompt

wait internet pr dekho , the best ui or kia ho skti he , or better ux kia hos kta he is ka ?

## Response snapshot

Searched the web: garment ERP fabric MRP, enterprise filter panels, and material shortage dashboards. Common patterns found:
- Group by material first (each fabric's total required), then drill down to its orders.
- KPIs that follow the filters.
- A status per line, with the reason shown.
- Filter chips, a way to clear filters, and filters kept in the link.
- Estimate vs actual consumption with the variance %.
- Knits in kg.

Proposed next steps for Fabric use:
1. A "By fabric" summary on top: fabric, GSM, orders, pcs, kg, unmeasured. Clicking a fabric filters the orders, so a fabric need not be required and each fabric's estimate stays separate.
2. Each order's Missing links to that customer's Width & Height tab.
3. Filters kept in the URL to share or bookmark.
4. Export to Excel/PDF from Reports.

Later: actual fabric issued vs estimate (variance %), and fabric stock vs need (shortage). Asked which to build.

## Outcome

- ✅ Impact: researched options for the owner to pick
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner picks items to build
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
