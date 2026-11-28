---
id: 0969
title: Garment weight own fabrics only
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["garment-weight", "fabric", "customer-catalog"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/admin/queries.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/components/admin/GarmentWeightsAdmin.tsx
tests:
 - tests/unit (726 passed), tsc, eslint
---

## Prompt

Dri-fit 140gsmglobal    
Micro meshglobal    
Light meshglobal    
Heavy Lycra fleeceglobal    
Polyzoneglobal    
Fleece 320gsmglobal    
Not sure, suggest oneglobal

 global k to nhi ayen ge customer me'

## Response snapshot

Customer's Ready Garment Weight tab now lists only that customer's own fabrics (Administration keeps the global ones); the "global" tag was removed and save refuses a fabric from another catalog. Intro text says fabrics come from this customer's Fabrics tab.

## Outcome

- ✅ Impact: Customer grid shows only its own fabrics
- 🧪 Tests: 726 passed, tsc, eslint clean
- 📁 Files: 3
- 🔁 Next prompts: none
- 🧠 Reflection: earlier assumption (own + global) was wrong for this owner

## Evaluation notes (flywheel)

- Failure modes observed: assumed Admin's add-order rule applies to weights
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
