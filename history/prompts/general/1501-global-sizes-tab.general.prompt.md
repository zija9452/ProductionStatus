---
id: 1501
title: Global sizes tab for catalog
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["admin","catalog","sizes","database"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0131_garment_size.sql
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/lib/domain/nav.ts
 - src/components/admin/SizesAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/components/admin/CustomerCatalogAdmin.tsx
 - src/components/admin/PanelSizesAdmin.tsx
 - src/components/admin/GarmentWeightsAdmin.tsx
 - tests/unit/admin-schemas.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass, 1 old warning)
 - npx vitest run (71 files, 867 tests pass)
---

## Prompt

admin me catalog me sizes hr catalog k alg define krne par rhe hen ek separate bna do sizes ka tab , us me ek br sizes de den ge to sb me whi a jayen bs , or hanging ho to sb me ho jaye , catalog se hata do ise

## Response snapshot

New garment_size table + Administration → Catalog → Sizes tab (add, rename, order, hide, delete). Width & Height and Ready Garment Weight use the active sizes for every style. Rename moves panel_size/garment_weight rows to the new name; delete removes them; hide keeps them. Sizes field removed from the style form and customer catalog. style.sizes column kept but unused. Migration 0131 seeds the list from existing style sizes. Migration not applied yet; asked the user.

## Outcome

- ✅ Impact: Sizes given once apply to all styles.
- 🧪 Tests: tsc, eslint, 867 unit tests pass; not browser-tested.
- 📁 Files: see list.
- 🔁 Next prompts: apply migration 0131; maybe drop style.sizes later.
- 🧠 Reflection: One list means kids and adult sizes show on every style.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
