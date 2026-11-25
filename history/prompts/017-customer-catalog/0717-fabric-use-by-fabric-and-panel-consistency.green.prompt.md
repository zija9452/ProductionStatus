---
id: 0717
title: Fabric use by fabric and panel consistency
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "ui", "consistency"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx (By fabric summary; Not measured links; panels on ui/Detail and ui/Field)
tests:
 - vitest 688 passed; tsc, eslint clean; Edge screenshots (By fabric selected, order panel, Filters panel); the link opened /administration/customers/<ss sports>/width-height
---

## Prompt

just 1 and 2 hi kam k hen

(during the work) side panel ka content bhi dekh lo , kese style font and weight and gap he ta k consistency rhe

## Response snapshot

Built the two picks:
1. **By fabric** table above the orders: Fabric, Orders, Pcs, kg, Not measured. Each fabric is totalled on its own. Clicking one shows only its orders (✓ and highlighted); clicking it again shows all. It follows every filter except the fabric one.
2. **Not measured** links to the customer's Width & Height tab, from the table cell and from the side panel.

Panel consistency: the order panel now uses the shared side-panel components (ui/Detail). That means DetailList (15px, 150px label column, the same gaps), Sec (small mono section headings), and TH/TD tables with an xs body and uppercase headings, all as in Shipments and WorkList. The Filters panel uses the app's form components (Field, Input, Select, Button), as in the other side-panel forms.

## Outcome

- ✅ Impact: fabric-first view, one click to fix missing sizes, panels look like the rest of the app
- 🧪 Tests: pass; screenshots checked
- 📁 Files: 1
- 🔁 Next prompts: commit/deploy
- 🧠 Reflection: use the shared Detail and Field components from the start

## Evaluation notes (flywheel)

- Failure modes observed: the first panel used its own sizes and gaps
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
