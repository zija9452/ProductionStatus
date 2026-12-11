---
id: 1502
title: Apply garment size migration
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: npm run db:migrate
labels: ["database","migration","sizes"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

  40 |     case "garment-weight": return <GarmentWeightsAdmin data={await Q.listGarmentWeights()} />; (src/components/ui/ErrorScreen.tsx:19:13)
[browser] Error: Failed query: select "id", "name", "active", "sort_order", "created_at", "updated_at" from "garment_size" order by "garment_size"."sort_order" = 0, "garment_size"."sort_order" asc, "garment_size"."name" asc
params:
    at Body (src\app\(staff)\app\administration\[section]\page.tsx:37:44)
    at Error (src/app/(staff)/app/error.tsx:7:10)
  35 |       return <StylesAdmin rows={rows} groups={groups} products={products} />;
  36 |     }
> 37 |     case "sizes": return <SizesAdmin rows={await Q.listSizes()} />;
     |                                            ^
  38 |     case "fabrics": return <FabricsAdmin rows={await Q.listFabrics()} />;
  39 |     case "width-height": return <PanelSizesAdmin rows={await Q.listPanelSizes()} />;
  40 |     case "garment-weight": return <GarmentWeightsAdmin data={await Q.listGarmentWeights()} />; (src/components/ui/ErrorScreen.tsx:19:13)

## Response snapshot

Cause: migration 0131 not applied. Ran npm run db:migrate (success). Table seeded with S, Small, M, Medium, L, Large, XL (styles used two naming styles). No Width & Height or weight figures exist for any size, so removing Small/Medium/Large is safe; asked the user.

## Outcome

- ✅ Impact: Sizes tab loads.
- 🧪 Tests: none (DB query check only).
- 📁 Files: none
- 🔁 Next prompts: delete Small/Medium/Large if user agrees.
- 🧠 Reflection: Seed merged two naming styles; checked data before suggesting deletes.

## Evaluation notes (flywheel)

- Failure modes observed: page opened before migration applied
- Graders run and results (PASS/FAIL): migrate PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
