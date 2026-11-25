---
id: 0730
title: Fabric unique by name and GSM
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "gsm", "uniqueness", "admin", "catalog"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0106_fabric_name_gsm_unique.sql
 - src/app/(staff)/app/administration/actions.ts
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/components/admin/PriceAdmin.tsx
 - src/components/requests/OrderWizard.tsx
 - src/app/(portal)/portal/[tab]/new/page.tsx
 - src/app/(staff)/app/new-order/page.tsx
 - src/lib/requests/create-order.ts
 - src/lib/requests/master-order.ts
 - src/lib/domain/master-order.ts
 - tests/unit/master-order.test.ts
tests:
 - npx tsc --noEmit (clean)
 - npx vitest run tests/unit (684 passed)
---

## Prompt

A fabric with this name already exists. , ab gsm bhi check kro na sath ,ek fabric he us ka gsm 130 160 200 he, to ab ?? fabric k sath gsm bhi same ho to ye error bhi aye , or admin (global , and customers k me thk kro ise

## Response snapshot

Fabric uniqueness is now name + GSM per owner (global or one customer): DB constraint `fabric_owner_name_gsm_unique` (migration 0106) and `fabricTaken()` in saveFabric, error "<name> <gsm> GSM already exists.". Because the same name can now have several GSMs, the order wizard, master order and customer price list pick the fabric by its label ("Polyzone 160 GSM") instead of the bare name; create-order and master-order validate against labels (master order still accepts a bare name for older forms).

## Outcome

- ✅ Impact: Polyzone 130/160/200 can coexist; same name + same GSM is rejected in both global and customer fabrics.
- 🧪 Tests: typecheck clean, 684 unit tests pass (masterChoices test updated for labels).
- 📁 Files: see list above.
- 🔁 Next prompts: run `npm run db:migrate` to apply 0106.
- 🧠 Reflection: name-keyed lookups downstream needed to move to the label, or the choices would collapse into one.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
