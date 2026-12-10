---
id: 1415
title: Rename extra sizes to Oversize
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["prices", "ui", "wording", "kit"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/PriceAdmin.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/lib/domain/prices.ts
 - src/lib/admin/schemas.ts
 - tests/unit/prices.test.ts
tests:
 - tsc clean; tests/unit/prices + admin-schemas (22 passed)
---

## Prompt

OverSize , not extra size , or ye kit me oversize 2xl kit k hen na price ?

## Response snapshot

"Extra sizes" → "Oversize" in Admin column, form, customer portal column, error messages and tests. Confirmed: on a kit, an Oversize price (e.g. 2XL) is the whole kit's price in that size (both pieces); the kit form now labels it "Oversize (whole kit price)".

## Outcome

- ✅ Impact: wording matches the owner's term; kit meaning shown on the form
- 🧪 Tests: 22 passed, typecheck clean
- 📁 Files: listed above
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
