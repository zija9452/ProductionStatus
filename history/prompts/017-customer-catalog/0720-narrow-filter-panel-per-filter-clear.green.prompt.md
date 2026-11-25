---
id: 0720
title: Narrow filter panel per-filter clear
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "filters", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx (optional `narrow` panel: 340px, no resizer)
 - src/components/work/FabricUse.tsx (filters panel narrow; Clear inside a filter clears only it; "Clear all" on the list)
tests:
 - vitest 688 passed; tsc, eslint clean; Edge: Fabric + Customer set, Clear inside Customer left only the Fabric chip; screenshot of the 340px panel
---

## Prompt

filter ki side bar kam ho , or clear main clear krta he usi specific pr clear kre na

## Response snapshot

- **Narrower panel:** the filters panel is now 340px wide, with no drag-to-resize. This is a new `narrow` option on the shared DataTable/DetailPanel; other panels are unchanged.
- **Clear on a filter's own screen** (Fabric, Customer, Order #, Order date, Margin) clears only that filter. The margin goes back to 0.5 / 0.5. It is disabled when that filter is not set.
- **On the filters list** the button reads "Clear all" and clears everything.

Checked in Edge: with Fabric and Customer set, Clear inside Customer left only the Fabric chip.

## Outcome

- ✅ Impact: smaller panel; Clear does what it says
- 🧪 Tests: pass; checked in the browser
- 📁 Files: 2
- 🔁 Next prompts: commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
