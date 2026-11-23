---
id: "0090"
title: "Neck style pattern no fallback"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["mockup-pattern", "neck-style", "admin"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/products.ts
  - src/components/requests/MockupWizard.tsx
  - src/components/admin/DocsAdmin.tsx
  - src/app/(staff)/app/administration/actions.ts
  - tests/unit/products.test.ts
tests:
  - npm test (244 passed), tsc, eslint
---

## Prompt

mockup pattern me nhi lg rhi na lag piuc , dekha he mene , ek hi a rhi he , lekin customer me bhi same whi pattern pic a rhi he mockup ki , q ?

or ye ghlti admin me bhi ho rhi he mene v neck select kia he to us ki pic k option me empty ana chahhiye he , jb k udhr round neck k picture show kr rha tha

## Response snapshot

Only a Round Neck pattern existed; pickDoc fell back to any picture of the product, so V-neck showed Round Neck.
Now a neck style never shows another neck style's picture (only its own or a no-neck one). In Admin, editing a saved
doc no longer lets product / neck style change (server keeps them too), so the Round Neck picture can't be moved to
V-neck; a new one auto-names "V-Neck Jersey mockup pattern" and warns when that product + neck already has one.

## Outcome

- Impact: customer and admin show the right picture per neck style.
- Tests: unit 244 pass; not tried in the browser.
- Next prompts: owner picks option 1 (separate products) or 2 (size chart per neck style).
