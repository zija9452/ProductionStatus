---
id: 1500
title: Size chart label shows category
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","size-charts","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(portal)/portal/[tab]/page.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

jersey round nech , lekin kis category ki ? qk wo alg alg category ki hen

## Response snapshot

Size chart rows on the customer Size Charts page now start with the article's Category (articleGroup name from CatalogProduct.groups), e.g. "Sublimation · Jersey · Round Neck". Articles without a Category keep "Jersey · Round Neck".

## Outcome

- ✅ Impact: Same-named articles in different Categories can be told apart.
- 🧪 Tests: tsc and eslint pass; not browser-tested.
- 📁 Files: page.tsx (SizingSpecs)
- 🔁 Next prompts: maybe group rows under Category headings instead.
- 🧠 Reflection: In code, "category" table = article; "articleGroup" = Category.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
