---
id: 0120
title: Categories and parts admin
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["catalog","category","parts","admin","mockup-wizard"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - drizzle/0034_article_groups_parts.sql
 - src/lib/db/schema/catalog.ts
 - src/lib/db/schema/request.ts
 - src/lib/domain/nav.ts
 - src/lib/domain/request.ts
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/lib/requests/products.ts
 - src/lib/requests/schemas.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/admin/NamedAdmin.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/requests/MockupWizard.tsx
 - src/components/requests/ProductCards.tsx
 - src/components/ui/SidePattern.tsx
tests:
 - npm test (274 passed)
 - npx tsc --noEmit, eslint, npm run build (pass)
---

## Prompt

bs jitna kaha he , utna hi kr do
(mid-turn) or excel data import nhi krna , is k according me khud dalun gi , wo dummy data tha
(mid-turn) ye bs dynamic hoga na , me administration se add kr dkun , article se pehle category ka ho , or article k bd parts ka tab

## Response snapshot

Built: Admin tabs Categories → Articles → Parts (all dynamic, Admin adds). Article form ticks its Categories (several allowed) and Parts. Mockup wizard: category chips first, then that category's articles ("Other" chip for uncategorized); each card shows the article's own parts (first open, others "+ Part"). Saved in request_item.parts (jsonb) and request_file.part; old requests keep fixed front/back/sleeve columns. Migration 0034 applied. No Excel import, no seed data. Not committed.

## Outcome

- Impact: dynamic categories and parts; existing articles have no parts until Admin ticks them
- Next: owner adds categories/parts in Admin and tests the wizard; commit on approval
