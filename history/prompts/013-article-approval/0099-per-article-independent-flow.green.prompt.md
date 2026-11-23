---
id: "0099"
title: "Per-article independent flow"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["mockup", "articles", "workflow", "migration"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0028_article_stages.sql
  - src/lib/domain/article-flow.ts
  - src/lib/domain/articles.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/app/(staff)/app/work-actions.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/lib/domain/channels.ts
  - src/components/work/RevisionReview.tsx
  - src/components/work/ActionBox.tsx
  - src/components/work/WorkList.tsx
  - src/components/work/ForwardDialog.tsx
  - src/components/work/StaffChat.tsx
  - src/components/work/StaffConversation.tsx
  - src/components/requests/ArticleDecide.tsx
  - src/components/requests/ArticleRevisions.tsx
  - src/components/requests/CustomerActions.tsx
  - src/components/requests/chat.tsx
  - tests/unit/article-flow.test.ts
  - tests/unit/articles.test.ts
tests:
  - npm test (259 passed), tsc, eslint
---

## Prompt

incharge ek article approved kre to teeno ho jaty hen ? is that a bug ?
hr article alg ,
jis pr click kia he , sirf whi agy brhe , jis pr changes hen , sirf whi tag me designer k pas jaye
hn
ok , then multiple select kr k APPROVED krne ka option bhi ho is me , qk 3 me se 2 approved krne ho ek nhi , to 2 ko alg alg approved krne se better ye rhe ga k dono ko select kr k approved kr dain,
kia flow hoga , ye btao

## Response snapshot

Each article now has its own stage (designer → incharge → admin → client → approved). ✓ moves only that article one
step on, ↩ changes (note, quoting the article) one step back. Several can be ticked and answered together (panel,
chat select bar, customer page). Forwarding an article's pictures = its ✓; Admin can't send an article the Incharge
hasn't passed. Requests list at every stage they are at; holder = earliest article; first hand-over stays
request-level. Dropped the uncommitted "wait for every answer" model.

## Outcome

- Impact: articles move independently; lists, chats and panels follow.
- Tests: unit 259 pass; not tried in the browser; e2e not run.
- Next prompts: owner tests end to end; ADR per-article holder if wanted.
