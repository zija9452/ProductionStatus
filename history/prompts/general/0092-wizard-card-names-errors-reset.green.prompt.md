---
id: "0092"
title: "Wizard card names errors reset"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["mockup-wizard", "validation", "ux"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0023_item_name.sql
  - src/lib/db/schema/request.ts
  - src/lib/domain/request.ts
  - src/lib/requests/schemas.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/components/requests/MockupWizard.tsx
  - src/components/requests/OrderWizard.tsx
  - src/components/ui/SidePattern.tsx
  - src/components/admin/AdminList.tsx
  - src/components/admin/CategoriesAdmin.tsx
  - src/components/admin/StylesAdmin.tsx
  - tests/unit/request.test.ts
  - tests/e2e/mockup-request.spec.ts
tests:
  - npm test (247 passed), tsc, eslint
---

## Prompt

phr s.no phr show ho view me order wise k according ,
a gya hen , bs tm ye front back pic k andar nhi blke uper kr do pics k ?
jb customer jersey 2 add kre to wo use jahn 2 ka form open ho whn le kr to jaye , wo to confused rehta he , qk wo 1 hi pr hota he na '
jersey 1 thi , us me ek ref pic de di , to dusri jersey me nhi di he , q ?dusra pura empty gya , koi ek note and koi ek image to zruri he na , ta k pta chl ske k krna kia he is me
error uper a rha he , lekin usi position pr he page , nazar hi nhi ata he error , panic ho jata he cistomer k req ja h nh rhi he
wo req submit hogyi , again whi article or us ka last page a rha he q ? jb k new ani chahiye he na , pichli ho gyi he submit
or hr jersey add krne ka nam bhi de customer ,

## Response snapshot

S.No column on Articles and Styles; FRONT/BACK badges above the picture; adding a card scrolls to it and flashes it;
every card needs a name (new request_item.item_name, migration 0023) and a description or picture, checked on the
client and server; errors show next to the buttons and on the card itself (red ring until fixed); after submit or
cancel the wizard state resets (Next cacheComponents keeps the page alive), for mockup and order wizards.

## Outcome

- Impact: customer flow clearer; no more empty second cards or reopened sent drafts.
- Tests: unit 247 pass; not tried in the browser; e2e not run.
- Next prompts: show card names in the order wizard; owner confirms "note or picture" vs both.
