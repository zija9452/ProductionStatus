---
id: "0109"
title: "Order wizard one tile per article"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order", "wizard", "articles"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/requests/queries.ts
  - src/components/requests/OrderWizard.tsx
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/lib/domain/order.ts
  - tests/e2e/order-request.spec.ts
tests:
  - npm test (271 passed), tsc, eslint
---

## Prompt

or sb se pehle to ek mockup me 3 articles hen to teeno alg alg show hon as a mockup order k wakt ,
(then) kia kro ge ??
(then) ok

## Response snapshot

Order wizard step "Choose mockups" now shows one tile per approved article ("MR-1105 · Article 1", its name, its
approved picture, the mockup title); the customer picks any of them. Picked articles of one mockup still share one
card in the fabric / sheet step. Add-on lists only articles already delivered (per article, from the delivered
orders' source items). Server accepts any non-empty subset of a mockup's approved articles and checks add-on articles
were delivered. "Place order with the approved articles" still preselects all of them. Message "Select at least one
article."

## Outcome

- Impact: customers order article by article.
- Tests: unit 271 pass; not tried in the browser by the agent. order-request.spec.ts still uses the old catalog
  (Shorts, fabrics) and was not run.
