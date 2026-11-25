---
id: 0713
title: Fabric use list style redesign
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
 - src/components/work/FabricUse.tsx (rewritten in the app's list style)
 - src/lib/domain/fabric-use.ts (measured pieces, per-size breakdown)
 - tests/unit/fabric-use.test.ts
tests:
 - vitest 688 passed; tsc, eslint clean; screenshots in Edge via the dev account menu (list, filters open, side panel)
---

## Prompt

ui thk kro is ki professional real world eye catching and advancedui thk kro is ki

(after a first redesign) filter chahiye hen filter jese fikter hity hen open krne closed wale , wese wo chahiye hen
ye ui nhi chahiye he , complete change kro , i dont like it

## Response snapshot

The first redesign (orange stat cards and a sticky side filter box) was rejected. Rebuilt Fabric use in the app's own list style:
- Estimate / Consumed chips with counts.
- A Search button that opens and closes the filter row: Fabric, Customer, Order #, From, To, Margin W / H.
- While closed, the filters in use show as chips with ✕.
- A totals line per fabric (kg are never added across GSMs), with the pcs that are not measured in red.
- The app's table: Order, Date, Customer, Style, Fabric, Pcs, kg, shortfall kg on Consumed, Now at, Not measured.
- Clicking an order opens the app's side panel (‹ › ⤢ ✕) with its details and a by-size table (pcs, in² per piece, kg). It also lists the shortfalls counted and what is not measured.

## Outcome

- ✅ Impact: matches the rest of the app
- 🧪 Tests: pass; screenshots checked
- 📁 Files: as listed
- 🔁 Next prompts: owner's look; fill other sizes; commit/deploy
- 🧠 Reflection: for this owner, "professional" means the app's existing patterns, not a new visual style

## Evaluation notes (flywheel)

- Failure modes observed: a first redesign that invented its own look
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): reuse existing list components first
