---
id: "0100"
title: "Designer per article"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["mockup", "articles", "designers", "chat", "migration"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0029_article_designers.sql
  - src/lib/db/schema/request.ts
  - src/lib/domain/article-flow.ts
  - src/lib/domain/articles.ts
  - src/lib/domain/channels.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/lib/requests/notifications.ts
  - src/app/(staff)/app/work-actions.ts
  - src/components/work/AssignDialog.tsx
  - src/components/work/RevisionReview.tsx
  - src/components/work/ActionBox.tsx
  - src/components/work/StaffChat.tsx
  - src/components/work/ChatPanel.tsx
  - src/components/work/ForwardDialog.tsx
  - src/components/work/WorkList.tsx
  - src/components/requests/ArticleDecide.tsx
  - src/components/requests/ArticleRevisions.tsx
  - src/components/requests/chat.tsx
  - tests/unit/channels.test.ts
  - tests/unit/article-flow.test.ts
  - tests/unit/articles.test.ts
tests:
  - npm test (268 passed), tsc, eslint
---

## Prompt

isi trha ye 4 articles hm al alg designer ko assign kr skty hen , jese aj article 1 ek designer ko assign kr dia he , or 2 dusre wale ko ,?? is ka flow kia hoga ??

lekin agr 3 article assign kiye hon 4 me se , or ek nhi assign kia kisi designer ko to wo incharge k pas hi rhe , bs ye jo article nmb a rhe hen na sode bar me yhn option ajaye , assign to ? is pr click kro to whi pop aye , k designmer select krne hon or note , agr note dia ho to chats me tag k sath msgs dikh jayen designer ko

(Chat choice: "Har designer ki alag chat (Recommended)")

## Response snapshot

Each article has its own designer (request_item.designer_id). On the request panel the Incharge gets "👤 Assign to…"
on every article not yet given (or "↻ Change designer"), and for several selected at once; a pop-up picks the designer
and an optional note. Unassigned articles stay with the Incharge ("Not assigned yet"). The note shows in that
designer's own chat tagged with the article. Incharge ↔ designer chats are one per designer (peer_id on messages and
moves); a designer sees only their chat, uploads only their articles and submits on their own. Lists, bells and
access follow the article's designer.

## Outcome

- Impact: articles of one request can be made by different designers in parallel.
- Tests: unit 268 pass; not tried in the browser.
- Next prompts: owner tests with two designers; ADR for per-designer chats if wanted.
