---
id: "0091"
title: "Articles and styles"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["catalog", "styles", "admin", "mockup-wizard", "migration"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0022_article_styles.sql
  - src/lib/db/schema/catalog.ts
  - src/lib/domain/products.ts
  - src/lib/admin/queries.ts
  - src/lib/admin/schemas.ts
  - src/app/(staff)/app/administration/actions.ts
  - src/app/(staff)/app/administration/[section]/page.tsx
  - src/lib/domain/nav.ts
  - src/components/admin/CategoriesAdmin.tsx
  - src/components/admin/StylesAdmin.tsx
  - src/components/admin/DocsAdmin.tsx
  - src/lib/requests/products.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(portal)/portal/[tab]/page.tsx
  - src/components/requests/MockupWizard.tsx
  - src/components/requests/ProductCards.tsx
  - src/components/ui/SizeCharts.tsx
  - src/components/work/WorkList.tsx
  - src/lib/domain/request.ts
  - tests/unit/admin-schemas.test.ts
  - tests/unit/products.test.ts
  - PROGRESS.md
tests:
  - npm test (246 passed), tsc, eslint
---

## Prompt

blke ye hta hi do, tm , k products me sirf products add hon , styles na add hon , jese jersey shorts , pant , jacket is trha k products add kr sken hm, then style k ek or bnao , jis me product select kren or style mention kren or us ki picture lga dain , array na jaye style ki ek sath , or customer ko product uper dikhayen or phr neck style ki jga Style ka option den

ok update kro , pehle admin then customer flo
size chart style k hisab se
or product ka nam article kr do ,
2. hr product ki style zruri he
kia flow he , kia kiya he

## Response snapshot

Products renamed "Articles" (name + route only; neck_styles column dropped, migration 0022). New Administration →
Styles: article, style name, mockup picture (required) and size chart picture (optional), one row per style, upload
on Save. Styles are company mockup_pattern docs with a style name; their size charts are size_chart docs with the same
style. Customer wizard shows only articles with a style; card has a required Style dropdown and shows that style's
picture and size chart (own → company → whole article). Customer page tabs pick a style. Company specs keeps whole-
article size charts and production patterns.

## Outcome

- Impact: owner can add Jersey → Round neck / V-neck each with own picture and chart.
- Tests: unit 246 pass; not tried in the browser; e2e not run.
- Next prompts: owner tries Admin → Articles / Styles, then the customer wizard.
- Reflection: style is stored in the existing neck_style columns to keep the diff small.
