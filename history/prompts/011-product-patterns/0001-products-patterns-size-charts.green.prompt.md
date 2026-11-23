---
id: 0001
title: Products patterns size charts
stage: green
date: 2026-10-24
surface: agent
model: claude-opus-5-5
feature: 011-product-patterns
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["products", "sports", "size-charts", "mockup-patterns", "mockup-wizard", "seed"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0012_product_patterns.sql
 - src/lib/db/schema/catalog.ts
 - src/lib/db/schema/request.ts
 - src/lib/domain/products.ts
 - src/lib/domain/request.ts
 - src/lib/admin/default-products.ts
 - src/lib/admin/pattern-svg.ts
 - src/lib/admin/schemas.ts
 - src/lib/admin/queries.ts
 - src/lib/requests/products.ts
 - src/lib/requests/schemas.ts
 - src/lib/storage/keys.ts
 - src/lib/storage/cloudinary.ts
 - scripts/seed-defaults.ts
 - scripts/seed-catalog.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/app/(staff)/app/work-actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/(portal)/portal/[tab]/new/page.tsx
 - src/app/(portal)/portal/[tab]/[code]/page.tsx
 - src/components/admin/SportsAdmin.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/DocsAdmin.tsx
 - src/components/admin/SizeChartEditor.tsx
 - src/components/ui/SizeChartTable.tsx
 - src/components/ui/DocPreview.tsx
 - src/components/requests/MockupWizard.tsx
 - src/components/requests/ProductCards.tsx
 - tests/unit/products.test.ts
 - tests/unit/default-products.test.ts
 - tests/unit/request.test.ts
 - tests/unit/admin-schemas.test.ts
 - tests/e2e/product-patterns.spec.ts
 - tests/e2e/mockup-request.spec.ts
 - tests/e2e/admin-catalog.spec.ts
 - PROGRESS.md
tests:
 - npm test (194 unit)
 - tests/e2e/product-patterns.spec.ts
 - tests/e2e/mockup-request.spec.ts
 - tests/e2e/admin-catalog.spec.ts
---

## Prompt

ok , or company ka default size chart and pattern bhi hon , k new customer ko khali na mile kch ., or net se utha kr dummy data bhi dal dena size chart and specs ka , ta k customer ka flow me samjh skun

(later in the same work) acha dekho , customer ko dikhane wala data to hm cloud db me rkhen ge na …; ok , shuru kro next; suite rok do , or best practices k sath code likho , all best practices and professional bnao , amnd advance; ok kro; mtlb ? database badal gya he ? ek hi project he na neon ka jns production ka; client side ui update nhi hui ?; (Next.js error: Export addDesign doesn't exist in target module); mockup ka pattern bhi to dikha ga ui pr , or size chart to hamre pas pics hen … mockup ka to den ge na mockup k wakt ya nhi dikhayen ge; use pta kese vhle ga k phr kesi hoti hen polo ya jersey ya socceer; Design ye to unnecessary he na , jb hm ideal image le rhe hen to

## Response snapshot

Built feature 011 on branch 011-product-patterns: sports table, products under sports with neck styles, company
default and per-customer size charts (table editor and/or picture) and mockup patterns per product; migration with
data move of old categories to "Teamwear"; idempotent dummy seed (sports, products, charts, hand-drawn SVG blank
front/back uploaded to Cloudinary). Admin: Sports, Products, Company specs. Customer wizard: product tiles with the
mockup pattern, PDF-style card (pattern, size chart, neck style, mockup/front/back descriptions with uploads), review;
"same design as" removed on owner request. Staff and customer request pages show the cards; Sizing specs lists charts.
Production patterns stay staff only. Owner decisions recorded in the spec.

## Outcome

- ✅ Impact: T001–T007 done; T008 (full e2e + build) running
- 🧪 Tests: 194 unit pass; three 011 e2e specs pass
- 📁 Files: see list
- 🔁 Next prompts: full suite result, merge 008 + 011 to master, then part 2 (pins, team colors)
- 🧠 Reflection: owner changed pattern visibility twice in one session; spec now records the final rule

## Evaluation notes (flywheel)

- Failure modes observed: a commit went in with 3 failing unit tests (fixed next commit); a Python heredoc turned \b into a backspace in a test regex
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, vitest PASS, playwright (011 specs) PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): gate commits on test exit codes
