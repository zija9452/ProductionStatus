---
id: 0712
title: Fabric use search
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "weight", "overview", "shortfall"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/fabric-use.ts (new: formula, sizeKey, partPanels, gsmOfText)
 - src/lib/requests/fabric-use.ts (new: orders, styles, widths/heights, GSM, consumed flag, shortfall redos)
 - src/components/work/FabricUse.tsx (new: side filters, margin, ticks, totals)
 - src/app/(staff)/app/[[...page]]/page.tsx (Overview, Admin)
 - tests/unit/fabric-use.test.ts (new)
 - specs/017-customer-catalog/spec.md, PROGRESS.md (pending 9, 10)
tests:
 - vitest 688 passed; tsc, eslint clean
 - DB: OR-1690-1 (ss sports, Polyzone 160 GSM, S 10 / M 2 / L 2 / XL 2 / 2XL 2 / 3XL 1): 10 S = 12.447 m² = 1.99 kg at 0.5 margin; other sizes listed as missing
---

## Prompt

ok bnao

## Response snapshot

Built Overview → **Fabric use** (Admin), with paper on hold:
- **Filters on the left:** Estimate or Consumed, Fabric (required), Customer, From and To dates, and the margin (Width + / Height +, default 0.5, the last one remembered).
- **Results:** a table of orders (pcs, kg, shortfall kg, missing). Tick orders to see a total; with none ticked, all shown orders are added up.
- **Rules:** as agreed (Transfer / Cutting, shortfall part panels, Stitching-only redo adds nothing).
- **Sizes:** S = Small and XL = X-Large are matched automatically.

Checked on the real order OR-1690-1: 10 Small = 1.99 kg. M, L, XL, 2XL and 3XL show as missing, because only Small has widths and heights so far.

## Outcome

- ✅ Impact: fabric estimate and consumption per order
- 🧪 Tests: pass; browser check pending (PROGRESS 9)
- 📁 Files: as listed
- 🔁 Next prompts: fill the other sizes; browser check; paper later; commit/deploy
- 🧠 Reflection: the real order's S/M/L against the style's Small/Medium/Large showed the size-name mismatch

## Evaluation notes (flywheel)

- Failure modes observed: size names differ between order sheets and styles (handled by sizeKey)
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
