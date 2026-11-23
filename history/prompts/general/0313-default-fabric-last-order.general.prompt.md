---
id: 0313
title: Default fabric from last order
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-wizard","fabric"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/app/(portal)/portal/[tab]/new/page.tsx
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit; eslint
 - tsx script on dev DB: ss sports → Light mesh, test → null
---

## Prompt

customer first time jis pr order de fabric pr , by default next order me whi selec a ajye , is it possible ?
ek hi jata he yr fabric , bs pichle order ka fabric de dena , hn article wise hi

## Response snapshot

lastOrderFabric(customerId): fabric of the customer's newest non-cancelled order line with a fabric. The order page passes it as `lastFabric` only if that fabric is still active. Every article added in the wizard (mockup articles, select all, preselect, old design) starts with it; under the select "Same as your last order" shows while it is that fabric. First order: empty as before.

## Outcome

- ✅ Impact: repeat customers don't pick the fabric again
- 🧪 Tests: tsc, eslint, DB check
- 📁 Files: 3
- 🔁 Next prompts: none
- 🧠 Reflection: owner chose one fabric per customer over the per-category rule
