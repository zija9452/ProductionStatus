---
id: 0714
title: Fabric use filters side panel
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "ui", "filters"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx (filters in the right side panel)
tests:
 - vitest 688 passed; tsc, eslint clean; Edge screenshots (panel open with a fabric chosen; closed with its chip)
---

## Prompt

yr ye filter k side bar panel me nhi a skte hen kia ? filter agr hm krna chahen jese filter ka appsheet me ata he ,

## Response snapshot

Moved the filters into the right side panel, as in AppSheet. A "Filter" button with a funnel shows the number of filters in use ("Filter · 1") and opens the panel. The panel holds Fabric, Customer, Order #, the order date from and to, and the cutting margin (Width + / Height +), with Done and Clear all. The list changes as soon as a filter is set. While the panel is closed, the filters in use stay as chips with ✕. Clicking an order still opens that order's working in the same panel.

## Outcome

- ✅ Impact: AppSheet-style filter panel
- 🧪 Tests: pass; screenshots checked
- 📁 Files: 1
- 🔁 Next prompts: owner's look; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
