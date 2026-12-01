---
id: 1048
title: Explain Fabric use Estimate table
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["explainer", "overview-page", "fabric-use", "paper"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

Order / Shortfall    Order date    Customer    Style    Fabric    Pcs    Fabric needed    Paper 60"    Paper 64"    Now at    Not measured what about this section ?

## Response snapshot

Identified the columns as the Fabric use table on Admin's Overview page, Estimate tab (FabricUse.tsx:206 columns, drawn at :539). Estimate = orders not through Transfer yet + shortfalls waiting to be redone; Consumed tab = what was used (columns become Order, Used on, Fabric used, Paper estimate, Paper used, Difference). Explained each column in plain words. Fabric kg: sum of (W + 0.5) x (H + 0.5) in² per panel from the customer's Width & Height tab, x 0.00064516 -> m², x GSM / 1000 (lib/domain/fabric-use.ts:1, margin :21). Paper metres: sum of (W + 0.5) x (H + 0.5) / roll width / 39.37, no wastage (lib/domain/paper-layout.ts:1). Roll widths (60", 64") come from Administration -> Printing paper sizes (lib/requests/fabric-use.ts:39), so a new width adds a column. Key caution: sizes without width/height add nothing, so "Fabric needed" and paper are too low until the red "Not measured" items are filled in; the link opens the customer's Width & Height tab.

## Outcome

- ✅ Impact: user knows what the Fabric use Estimate table shows, how its numbers are worked out, and where its code is. No code changed.
- 🧪 Tests: none (question only)
- 📁 Files: none changed
- 🔁 Next prompts: change a column, the margin, or the paper gap if the user wants
- 🧠 Reflection: the pasted headers matched the Estimate tab only (Consumed renames several), which pinned down the exact view.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
