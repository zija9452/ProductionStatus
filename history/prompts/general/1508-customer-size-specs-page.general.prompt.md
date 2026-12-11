---
id: 1508
title: Customer size specs page
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["admin","size-specs","product-menu"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/nav.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/components/admin/CustomerPicker.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (867 pass)
---

## Prompt

ok

## Response snapshot

Took "ok" as Admin-only (the default offered). Added Product ▾ → Customer Size Specs (/app/administration/size-specs): a Customer dropdown (?customer=<customer id>) then the existing CustomerCatalogAdmin list and form for that customer. Same saveCustomerStyle and customer_doc data as Customers → customer → Catalog, so both stay in step.

## Outcome

- ✅ Impact: Size specs can be added from Product as well as the customer's page.
- 🧪 Tests: tsc, eslint, 867 unit tests pass; not browser-tested.
- 📁 Files: nav.ts, section page.tsx, CustomerPicker.tsx
- 🔁 Next prompts: give other staff roles access if wanted.
- 🧠 Reflection: Reused the customer tab's component instead of a second form.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
