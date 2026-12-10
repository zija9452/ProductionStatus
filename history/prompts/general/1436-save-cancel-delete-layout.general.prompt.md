---
id: 1436
title: Save Cancel and Delete layout
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["admin","forms","ux","delete"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/AdminList.tsx
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/PriceAdmin.tsx
 - src/components/admin/RushAdmin.tsx
 - src/components/admin/CustomerCatalogAdmin.tsx
 - src/components/admin/GarmentWeightsAdmin.tsx
 - src/components/admin/PanelSizesAdmin.tsx
 - src/components/admin/ProductionAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/components/admin/UsersAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/admin (pass)
 - npx vitest run tests/unit (66 files, 859 tests pass)
---

## Prompt

save and remove brabr me he , remove aesa l rha he k cancel , price ek br ajayen to nhi ho skty remove , save , cancel button do puri ui pr , phr right side neeche delete button

## Response snapshot

Added a shared FormButtons (Save + Cancel; Cancel closes the AdminList panel via a `close` now carried in ListCtx; no Cancel outside a panel). Used it on every admin form's submit row (NameOrderForm and so all catalog/production lists, customer styles/fabrics, styles, employees, paper sizes, users, rush, price, weights/panel sizes). Price and Rush "Remove" replaced with the existing DeleteButton: separate row, bottom right, red, confirm pop-up.

## Outcome

- ✅ Impact: Consistent Save/Cancel across admin panels; Delete apart and confirmed
- 🧪 Tests: tsc, eslint, unit tests pass; no browser test (not asked)
- 📁 Files: 10 admin components
- 🔁 Next prompts: extend to non-admin forms if wanted
- 🧠 Reflection: Reused existing DeleteButton convention rather than a new one

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
