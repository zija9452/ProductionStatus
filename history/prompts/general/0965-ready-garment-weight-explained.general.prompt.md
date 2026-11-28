---
id: 0965
title: Ready garment weight explained
stage: explainer
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["garment-weight", "catalog", "explainer"]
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

acha mere project me ek field he ready garment weight , ye kese work krta he ??

## Response snapshot

Explained from code: Administration → Ready Garment Weight (global) and the customer catalog tab of the same name list every style with its sizes. Admin types the kg of one finished piece per size (up to 3 decimals, e.g. 0.195). Save replaces that style's row (empty boxes removed, only the style's current sizes kept) in table garment_weight (style_id, size, kg, unique per style+size) and logs "Ready Garment Weight saved". It is only stored today: no order, shipment, invoice or report reads it yet; it was added 2026-11-25 for planning shipments later (e.g. qty × kg = parcel weight).

## Outcome

- ✅ Impact: Clarified; no code change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe use weight in shipments
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
