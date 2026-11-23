---
id: 0151
title: Style category first, names per category
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","styles","articles","migration"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0037_article_name_per_category.sql
 - drizzle/meta/0037_snapshot.json
 - drizzle/meta/_journal.json
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/lib/admin/queries.ts
 - src/components/admin/StylesAdmin.tsx
tests:
 - npm test; tsc, eslint pass
---

## Prompt

style me pehle category choose kren e , phr article , qk baseball ki jersey and basketball ki jersey alg alg hoti hen , or style bhi change hota he or specs or parts bhi
(mid-turn) admin me basketball jersey kia nam ?? mtlb ? kia rule he short me btao mjhe

## Response snapshot

Article names now unique per category (migration 0037: unique(category_id, name)), so Baseball and Basketball can each have "Jersey". Style form: Category dropdown first, then that category's articles. Styles list has Category + Article columns. In Admin, articles are labelled "Category · Article" (e.g. "Basketball · Jersey") in titles, filters and price list. Styles, size charts and parts were already per article, so each Jersey has its own.

## Outcome

- Impact: same article name in different categories, each with own styles/specs/parts
- Next: owner adds data; customer side already groups by category
