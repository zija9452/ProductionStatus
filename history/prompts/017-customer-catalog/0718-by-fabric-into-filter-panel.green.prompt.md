---
id: 0718
title: By fabric into filter panel
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "filters", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx (By fabric moved into the Filter panel; one totals line on the page)
tests:
 - vitest 688 passed; tsc, eslint clean; Edge screenshot of the Filters panel with Polyzone chosen
---

## Prompt

By fabric · click one to see only its orders
Fabric    Orders    Pcs    Fabric needed    Not measured
Polyzone 160 GSM    1    19    1.99 kg    9 pcs (not in the kg)By fabric · click one to see only its orders
Fabric    Orders    Pcs    Fabric needed    Not measured
Polyzone 160 GSM    1    19    1.99 kg    9 pcs (not in the kg) , yhi to hota he filter me , aese hi to lgty hen na filter

## Response snapshot

Agreed: the By fabric table was doing a filter's job. Removed it from the page and made it the Fabric filter in the Filter panel, as AppSheet shows values with their counts:
- The choices are "All fabrics", then each fabric with its orders, pcs, unmeasured pcs and kg.
- Picking one selects it (a round radio and a highlight), and the list updates.

The page keeps one totals line, each fabric's own total (kg never added across fabrics), showing just the chosen fabric when one is picked. The chosen fabric shows as a chip with ✕, and the button reads "Filter · 1".

## Outcome

- ✅ Impact: no duplicate table; the fabric choice shows its totals
- 🧪 Tests: pass; screenshot checked
- 📁 Files: 1
- 🔁 Next prompts: commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: a summary table that was really a filter
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
