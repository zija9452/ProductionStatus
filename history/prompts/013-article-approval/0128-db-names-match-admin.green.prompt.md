---
id: 0128
title: DB names match admin tabs
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["database","naming","migration"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/lib/db/schema/catalog.ts
 - src/lib/db/schema/request.ts
 - drizzle/0035_db_names_match_admin.sql
 - drizzle/meta/0035_snapshot.json
 - drizzle/meta/_journal.json
tests:
 - npm test (274 passed); tsc pass; drizzle-kit generate shows no changes
---

## Prompt

db me ad dnhi ho rhi hen ye categories
to thk kro na neon me table k name ,is trha to bd me confusion hogi
(mid-turn) tm bhi internet se chl rhe ho , mtlb net thk a rha he dekho koi reason hoga

## Response snapshot

Categories were saving (Basketball in article_group); confusion was table names. Renamed in DB only (code keys unchanged): category→article, article_group→category, group_ids→category_ids, category_id→article_id (customer_doc, price_row, request_item), category_name→article_name, with pkeys/unique/FK names. Hand-written migration 0035 + snapshot built from a fresh generate; applied after a short DNS outage on this PC (name resolution failed for google.com too, then recovered).

## Outcome

- Impact: Neon tables: article, category, part, customer_doc (styles)
- Next: owner checks Neon and Admin
