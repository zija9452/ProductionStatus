---
id: 0967
title: Garment weight per fabric
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["garment-weight", "fabric", "admin", "migration"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0111_garment_weight_fabric.sql
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/components/admin/GarmentWeightsAdmin.tsx
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - tests/unit/admin-schemas.test.ts
tests:
 - tests/unit (726 passed), tsc, eslint
---

## Prompt

C . qk ye blkl perfect chahiye he isse agy shipment plan bne ga , to ye khud den ge ready garment ka hr size ka weight fabric k according , or admin me bhi aesa hi ho

(mid-turn) admin and customer dono me hogi na ye changes?

## Response snapshot

Option C built. garment_weight gains fabric_id (NOT NULL, FK fabric, cascade), unique (style, fabric, size); migration 0111 applied (the 1 old fabric-less test weight, Round Neck XS 0.5 kg, removed). Ready Garment Weight tab now shows per style a grid: a row per fabric × a box per size. Administration (global catalog) lists the global fabrics; a customer's tab lists the customer's own fabrics first, then the global ones (marked "global"). Hidden fabrics show only while they hold a weight. Save validates sizes and that each fabric belongs to that catalog; history logs weights and fabric count. Summary shows "N of M fabrics complete". Same component and code for both Administration and customer tabs.

## Outcome

- ✅ Impact: Exact weight per style × fabric × size, both catalogs
- 🧪 Tests: 726 passed, tsc clean, eslint clean (pre-existing unused stylesByProduct warning)
- 📁 Files: 9
- 🔁 Next prompts: use weights in the shipment plan
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
