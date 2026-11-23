---
id: 0177
title: Change request on approved article
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["approval","change-request","responsive","customer-portal"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0046_article_change_request.sql
  - src/lib/db/schema/request.ts
  - src/lib/domain/articles.ts
  - src/lib/domain/notifications.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(staff)/app/work-actions.ts
  - src/components/requests/ArticleDecide.tsx
  - src/components/requests/ArticleRevisions.tsx
  - src/components/requests/CustomerActions.tsx
  - src/components/requests/ProductCards.tsx
  - src/components/requests/parts.tsx
  - src/components/ui/AppShell.tsx
  - src/components/work/RevisionReview.tsx
  - src/components/work/WorkList.tsx
  - tests/unit/customer-on-rev.test.ts
tests:
  - npx vitest run (286 passed)
  - npx tsc --noEmit (pass)
  - eslint (pass)
---

## Prompt

ok kro implement

(mid-turn) ye sb responsive bhi he ? desktop pr aese hi rhe bs responsive bhi kr do , k mbl me padding bht kam hi rkho

## Response snapshot

Change Request flow. On an approved article, every sent Rev in Earlier revisions has "Request a change" and, on revisions other than the approved one, "Approve Rev N instead". Both first warn "Rev 1 is already approved… stays approved until J&S replies", and also warn when an order is already placed. The approval stays. The request goes to Admin's Inbox ("Change requested") with a bell. Admin sees a box on the article with ✓ Accept (approve that Rev, or send the changes to the Incharge with base_rev) or Decline (a reason is required, and the customer's bell shows it). The customer card shows "Change requested · waiting for J&S". Migration 0046 (request_item.change_req_rev/kind/note) applied. Mobile: AppShell main max-sm:p-2, and cards/history boxes have smaller padding below sm. Desktop is unchanged.

## Outcome

- ✅ Impact: approved articles can only change through Admin, and orders stay safe
- 🧪 Tests: 286 unit pass
- 📁 Files: see list
- 🔁 Next prompts: browser check; show the decline reason inside the customer chat; Admin phone-record with a Rev choice
- 🧠 Reflection: reopening keeps the old approvedRev so an order's pictures never go blank

## Evaluation notes (flywheel)

- Failure modes observed: python heredoc turned \n into real newlines in TS strings (fixed)
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
