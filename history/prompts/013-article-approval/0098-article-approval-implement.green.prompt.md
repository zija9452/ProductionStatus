---
id: "0098"
title: "Article approval implementation"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: /sp.implement (manual)
labels: ["mockup", "approval", "orders"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0025_article_approval.sql
  - src/lib/domain/articles.ts
  - tests/unit/articles.test.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(staff)/app/work-actions.ts
  - src/components/work/ActionBox.tsx
  - src/components/work/WorkList.tsx
  - src/components/requests/ArticleRevisions.tsx
  - src/components/requests/ArticleDecide.tsx
  - src/components/requests/CustomerActions.tsx
  - src/components/requests/Conversation.tsx
  - src/components/requests/OrderWizard.tsx
  - src/components/requests/OrderDetails.tsx
  - src/components/ui/Gallery.tsx
  - src/lib/domain/order.ts
  - PROGRESS.md
tests:
  - npm test (255 passed), tsc, eslint
---

## Prompt

to kro
or jitne bhi mockup bne hen or un ki history sb delte kr do
specs or pattern wali images delete nhi krni hen
or mockup ka bhi compolete kro hogyaa he wo ?
kia kr rhe ho ?? kia ye flow complex ho jaye ga ? or kia best he ?? mjhe ye bhi btao ?
short m
ok , bna do , or is me kitne pr working ho gyi he

## Response snapshot

Deleted the 5 mockup requests with their history and 38 request pictures (styles, size charts, patterns and order
OR-2059 kept). Implemented 013 T001–T018: migration, domain rules + tests, designer per-article uploads, customer and
Admin per-article decisions, staff/customer per-article views, orders take only approved articles with name and
approved picture. Kept the order simple (no checkboxes) per owner. E2E (T019) not written/run.

## Outcome

- Impact: article-wise flow works end to end in code.
- Tests: unit 255 pass; e2e pending; not tried in the browser.
- Next prompts: try the flow in the browser; write T019 e2e.
