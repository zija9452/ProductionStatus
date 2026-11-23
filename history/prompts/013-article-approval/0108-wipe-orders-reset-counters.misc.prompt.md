---
id: "0108"
title: "Wipe orders and reset counters"
stage: misc
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["data", "cleanup", "sequence"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/db/schema/request.ts
  - drizzle/0033_order_code_1001.sql
  - PROGRESS.md
tests:
  - none (data change, verified with queries)
---

## Prompt

ok , order ka sara data db se delete kr do , new bnau gi testing ka data or is me abhi se reset kr do counter reset , qk od zero ho jayen ge is me
(then) hn shortfall bhi rest kr do ,  ok ok

## Response snapshot

Dry run shown first (OR-2059 "testing", 2 print files, 1 sheet, no shortfalls); deleted on the owner's yes with its
2 Cloudinary files; order counter restarted (next OR-1001), shortfall counter restarted (next 1); schema order start
changed 2001 → 1001 (migration 0033, applied). Only MR-1105 left.

## Outcome

- Impact: clean order data; next order OR-1001, next shortfall 1.
