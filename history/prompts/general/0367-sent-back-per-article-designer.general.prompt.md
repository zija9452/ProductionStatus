---
id: 0367
title: Sent back per article designer
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 015-revision-cleanup
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup","sent-back","panel"]
links:
  spec: specs/015-revision-cleanup/plan.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/articles.ts
 - src/components/work/WorkList.tsx
 - src/components/requests/ArticleRevisions.tsx
 - tests/unit/articles.test.ts
tests:
 - npx vitest run tests/unit/articles.test.ts (16 passed)
---

## Prompt

ye jo sent back he ye tamam article ka total hota he na ? mjhe all article ka to total nhi cjhahiye he , mjhe article wise sent back report chahiye he na k p[ta chle k kis designer ki zyada back ayi hen , to ? sent back ko col se htao side bar me do clean ui k ath , kia honi chahiye he ?

(follow-ups) nhi itni zyada nhi chhaiye he , bs article nmb then us ki back nmb nmb or designer name bs , aese ho , or koi report nhi just ui me show ho simple sa, btao kia kro ge / ok

## Response snapshot

Staff MR side panel "Sent back" field: for article-wise mockups one line per article and designer ("A1 · 3 · Hira"),
counting only internal backs, credited to the designer whose pictures went back; hidden when nothing was sent back.
Removed the per-card count. New pure function sentBackByDesigner with a unit test.

## Outcome

- ✅ Impact: per-designer backs visible in the panel
- 🧪 Tests: articles unit tests pass; tsc + eslint clean
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
