---
id: 0248
title: Delete catalog data
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data","cleanup","catalog"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none (database only)
tests:
  - none
---

## Prompt

sb categories or style or parts sb delete kr do

ok

## Response snapshot

Listed then deleted: group Basketball, categories Jersey + Short, 2 styles (with their parts), 15 company files (patterns, size specs, piece photos, cover) incl. Cloudinary. Parts table was already empty. Fabrics (7), customer, staff kept.

## Outcome

- Impact: catalog empty; owner will add again in Admin.
