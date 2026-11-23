---
id: 0297
title: Order pictures band shows Rev
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["revision-band","orders"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
tests:
 - npx tsc --noEmit
 - npx eslint src/lib/requests/queries.ts
 - one-off tsx script on dev DB: orderGroup bands (staff "Rev 1.2", customer "Rev 1")
---

## Prompt

order req me jo images a hi hen un pr rev nmb likhe aye na , ta k order k wakt hmy dhoondne me easy rhe, ya nhi ?
ok, edge case samjh nhi aya he

## Response snapshot

Explained the edge case (order placed on Rev 2, article later re-approved at Rev 3: the band shows the order is Rev 2). Added `askedOn(itemIds)` and `bandUrl(...)` in queries.ts as the one place that builds the band with the article's version (customer whole Rev, staff exact); getRequest's stamp, order sourcePics, approvedMockups (tile + images) and orderGroup now all use it. orderGroup pic is now banded for staff too. Verified on OR-1001/OR-1002.

## Outcome

- ✅ Impact: every order picture says MR · article · Rev · ref
- 🧪 Tests: tsc, eslint, DB script
- 📁 Files: 1
- 🔁 Next prompts: bell "Ready for your review" rows with article; test print photos band
- 🧠 Reflection: one bandUrl helper removed four near-duplicate stamp calls
