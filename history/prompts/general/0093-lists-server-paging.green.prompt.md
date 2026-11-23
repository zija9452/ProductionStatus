---
id: "0093"
title: "Lists server paging"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["paging", "lists", "performance", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/requests/queries.ts
  - src/lib/requests/schemas.ts
  - src/app/(staff)/app/work-actions.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(staff)/app/[[...page]]/page.tsx
  - src/app/(portal)/portal/[tab]/page.tsx
  - src/components/ui/ScrollMore.tsx
  - src/components/ui/DataTable.tsx
  - src/components/work/WorkList.tsx
  - src/components/requests/RequestTable.tsx
  - src/components/requests/CustomerRequests.tsx
  - src/components/admin/AdminList.tsx
  - src/components/admin/StylesAdmin.tsx
  - src/components/requests/MockupWizard.tsx
  - src/app/(staff)/app/layout.tsx
  - src/components/ui/Layout.tsx
  - src/components/work/WorkList.tsx
  - src/lib/domain/nav.ts
  - PROGRESS.md
tests:
  - npm test (247 passed), tsc, eslint; paged search query run against Neon
---

## Prompt

+style ka button sb se pehle ho admin me
inbox me every thing andd new request ek hi kam kr rhe hen na ,to al alg q hen , ek hi kr do
New requests, items sent back to you, and customer messages ye text remove kro
notification k neeche q he page heading , usi me honi chahiye hen na , jese inbox admin
all me hi dropdown aty jayen na , g se tab q bn rhe hen (style k page me)
kam kro is k width
in me paginations kia lgi hen , ya scroll down krte jayen or data ata jaye ga , aese kr lo / start me 100 fetchd ho jayen . / article , style page pr , inbox pages pr sb k , my tasks , overall sb pages pr yhi lga do / customer k bhi
C:\Users\Administrator\Pictures\345.PNG is ki ui fix kro , ek jesi ek hi me sb ko adjust kro ,
jersey trouse ka jo text he us ki heioght kam kro thori
server se bhi 100 100 hi yen , abhi lga do puri app or

## Response snapshot

"+ New" first in admin toolbars; Inbox reason chips hidden when only one kind; Inbox subtitle removed; staff bell on
the heading row; Styles article filter as a narrow dropdown; equal article tiles with a fixed picture box and a
slimmer name strip; lists draw 100 rows and add 100 on scroll; request lists now come 100 at a time from the server
(search and Mockups/Orders on the server), staff and customer; the Inbox loads whole for its reason chips.

## Outcome

- Impact: big request histories stay fast; lists feel the same.
- Tests: unit 247 pass; not tried in the browser; e2e not run.
- Next prompts: server paging for shortfalls / admin customers if they grow.
- Reflection: dev server shares .next with build; don't run build while it runs.
