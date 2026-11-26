---
id: 0774
title: Printing paper built
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["printing-paper", "fabric-use", "layout", "metres"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/paper-layout.ts
 - src/lib/requests/fabric-use.ts
 - src/app/(staff)/app/fabric-use-actions.ts
 - src/components/work/PaperLayout.tsx
 - src/components/work/FabricUse.tsx
 - tests/unit/paper-layout.test.ts
 - PROGRESS.md
tests:
 - tests/unit/paper-layout.test.ts (4 new); full suite 709 passed
---

## Prompt

ok

## Response snapshot

Built printing paper into Overview → Fabric use. All the working is on the server.

- **Layout:** the EuropeanSports DTF MaxRects packer, tried in 6 orders. Panels may turn 90°, with a 0.5" gap between panels and 0.5" from every edge.
- **Roll widths:** taken from the paper size names.
- **Estimate:** a Paper column for each width, on order rows and waiting shortfall rows.
- **Consumed:** Paper estimate (on the roll Printing used), Paper used and Difference.
  - Paper used comes from the non-test print runs; sq ft is turned into metres, and shortfalls printed again are added.
- **Tile:** the paper total.
- **Side panel:** the breakdown, and an SVG picture of the roll fetched when the panel opens (with 60"/64" chips).

Results: OR-1690-1 is 18.64 m on 60" and 18.14 m on 64". tsc and eslint are clean; 709 tests pass. Not yet checked in the browser.

## Outcome

- ✅ Impact: paper estimate vs consumed live in Fabric use.
- 🧪 Tests: 709 passed
- 📁 Files: see list
- 🔁 Next prompts: browser check; real panel sizes.
- 🧠 Reflection: random swap tries gave only ~1% more, so they were left out to keep it fast and simple.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc, eslint, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
