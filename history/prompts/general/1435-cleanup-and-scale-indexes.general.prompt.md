---
id: 1435
title: Cleanup and indexes for scale
stage: refactor
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["cleanup", "performance", "database", "billing-plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/estimate.ts
 - src/lib/db/schema/request.ts
 - drizzle/0125_scale_indexes.sql
tests:
 - tsc, eslint, unit tests (854)
---

## Prompt

ok , so now hm ne wo step krna he jo details btayi thi mene invoice create ka , kia kro ge ? pehle unnecessary code remove kr do , and agr order 1000000+ ho jayen to easily handle ho jaye ga ??
(mid-turn) unnececssary code remove kr do

## Response

Removed unused partPieces filters (groupCodes, customerId) and an unused import. Database had almost no indexes on request / request_item / request_file / request_message; added 9 btree indexes (migration 0125, applied): request (type, submitted_at), (at, submitted_at), (customer_id, submitted_at), group_code, kit_with; request_item request_id, source_item_id; request_file request_id; request_message request_id. Explained the invoice step plan and asked the 4 open billing questions.

## Outcome

- ✅ Impact: lists, panels and kit lookups use indexes at large scale
- 🧪 Tests: tsc, eslint, 854 unit tests
- 📁 Files: listed; not committed
- 🔁 Next prompts: billing answers, then build Billing page + customer Billing tab
- 🧠 Reflection: "contains" search (ilike %x%) needs a trigram index at millions of rows
