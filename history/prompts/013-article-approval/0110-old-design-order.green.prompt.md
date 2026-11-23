---
id: "0110"
title: "Old design in the order wizard"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order", "wizard", "old-design", "legacy"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/components/requests/OldDesignDialog.tsx
  - src/components/requests/OrderWizard.tsx
  - src/components/requests/OrderDetails.tsx
  - src/lib/domain/order.ts
  - src/lib/requests/schemas.ts
  - src/lib/requests/excel.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(portal)/portal/[tab]/new/page.tsx
  - tests/unit/order.test.ts
tests:
  - npm test (272 passed), tsc, eslint
---

## Prompt

acha ek issue ye he k addon wo order jo delivered hue hon , or new wo order jin ka mockup approved ho chuka ho , lekin aese bhi bht se orders hen jis ka recprd db me hoga hi nhi , or hmari company pichle 15 sal se kam krrhi he is pr , lekin software ab bn rha he , to bht sara record nhi hoga software pr , ab is k liye kia solution he ?? kia krun me ??
(then) optin 2 , lekin ye hoga kes e, short me btao flow ??
(then) nhi , kch easy flow rkhna he , k order a jaye hmare pas ,
(then) foran hi
(then) old design ka box pehle rkho , baki bd me
(then) customer me

## Response snapshot

Simplest flow: in the order wizard (New order and Add-on) a first box "+ Old design" opens a pop-up (article, old
pictures, optional note); the article joins one "Old design" pick and the order goes on as usual (fabric, sheet,
deadline, submit). No mockup, no approval. Server: any active product, ≥1 picture under this order's folder; the
pictures are the order line's files, the note its notes; parent codes leave "OLD" out. Staff see "Old design" with
the customer's pictures and note on the order lines, sheets and Excel.

## Outcome

- Impact: customers can order designs made before the portal; the order reaches J&S directly.
- Tests: unit 272 pass; not tried in the browser by the agent.
