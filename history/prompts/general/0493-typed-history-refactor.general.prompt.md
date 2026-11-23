---
id: 0493
title: Typed history refactor
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["architecture", "history", "refactor", "db"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/history-kind.ts
 - src/lib/db/schema/request.ts
 - drizzle/0084_history_kind.sql
 - drizzle/0085_history_kind_required.sql
 - scripts/backfill-history-kind.mts
 - tests/unit/history-kind.test.ts
 - src/lib/requests/{queries,workflow,lists,notifications,customer-approvals,customer-view,shipments,shortfalls,create-order,master-order}.ts
 - src/lib/domain/{articles,change-history,channels,order-flow}.ts
 - src/components/requests/{chat,ArticleRevisions,CustomerActions,CustomerRequests}.tsx
 - src/components/work/{WorkList,ActionBox,RevisionReview,StaffChat,TestPrintPhotos,DeadlineField}.tsx
 - src/app/(staff)/app/work-actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - tests/unit/{change-history,channels}.test.ts
 - tests/e2e/article-approval.spec.ts, tests/e2e/fixtures/users.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src (pass)
 - npx vitest run tests/unit (535 pass, incl. 73 new history-kind cases)
 - DB before/after comparison of 9 derived facts (all SAME)
---

## Prompt

ok , best practice pr kro , bht ehtiyat se , k koi connection naa tooty , or hr step pr check krna k ye kahn use ho rha he or ab thk chl rha he ya nhi , best practice pr kro ise complete or mjhe btana

(mid-turn) or best practice pr hi scema api , or jese hota he jo bhi process sb best practice pr bnana

## Response snapshot

Phase 1: request_history gets `kind` (NOT NULL, 57 fixed codes) and `data` jsonb (stage, rev, from/to, approve, approved, byAdmin, reopenFor, name), index (request_id, kind). One mapping (historyKind) in lib/domain/history-kind; every one of the 45 inserts goes through withKinds (the NOT NULL type makes a missed one a compile error). 214 existing rows backfilled, none "other". Phase 2: every place that derived facts from the action text (SQL in queries/workflow/notifications/customer-approvals, and in-memory in domain + components: stage dates, TP rounds, Rev numbers, change requests, deadline changes, chat rows, notifications) now reads kind/data via kindOf/dataOf/isStageDone. Checks: tsc, eslint, 535 unit tests, and 9 derived facts compared old vs new on the DB — identical. Not changed: display texts (bell wording, chat captions) still show the action text; shortfall_history is a separate table still text-based (next step).

## Outcome

- ✅ Impact: history facts are typed; renaming a text can't break counts/dates/Revs
- 🧪 Tests: see above; e2e not run
- 📁 Files: see list
- 🔁 Next prompts: shortfall_history the same way; stored stage facts only if needed
- 🧠 Reflection: the NOT NULL kind made the compiler list every writer
