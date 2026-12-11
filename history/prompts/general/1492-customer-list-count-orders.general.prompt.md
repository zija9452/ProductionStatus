---
id: 1492
title: Customer list counts orders
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","paging","orders"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/components/requests/RequestTable.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run tests/unit (pass)
---

## Prompt

customer k order req me list ati he k ye orders hen 20 or 21 hue the k loading aya k loading 50 of 90 ?? q ?

(mid-turn) or invoice cfreate me wo parts leta he ya orders ?

## Response snapshot

Cause: the list loads order parts 50 at a time but shows one row per order, while the note counted parts. listRequestPage now also returns orderTotal (distinct orders); the customer's RequestTable note shows orders shown of orders in all. Loading still fetches parts by page. Answer: invoice create picks whole orders (one price summary per order), all its parts' lines come with it.

## Outcome

- Impact: "Loading more" numbers match what the customer sees.
