---
id: 0084
title: Test print flow built
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 012-test-print
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["order","test-print","workflow","spec-012"]
links:
  spec: specs/012-test-print/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/012-test-print/spec.md
 - specs/012-test-print/tasks.md
 - src/lib/domain/order-flow.ts
 - tests/unit/order-flow.test.ts
 - src/lib/db/schema/request.ts
 - drizzle/0020_test_print.sql
 - src/lib/requests/workflow.ts
 - src/lib/requests/queries.ts
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
 - src/lib/domain/request.ts
 - tests/unit/request.test.ts
 - src/lib/domain/notifications.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/work/ActionBox.tsx
 - src/components/work/ChatMoves.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/Production.tsx
 - src/components/requests/Conversation.tsx
 - src/components/requests/CustomerRequests.tsx
tests:
 - vitest 251 passed (new: test print rules, hand-offs, customer steps); tsc, eslint clean
---

## Prompt

ok , bs client se interaction ka kam cloud pr jaye , baki local server pr rhe
local server pr rhen sb images order ki , koi bhi cloud pr na ajye
(mid-turn) kia flow he short me ?

## Response snapshot

Wrote spec 012 (test print + order pictures stay in the office) and tasks; branch 012-test-print. Built T001–T005, T007: request.test_print (none/needed/printing/ready/customer/approved, migration 0020 applied); order rules (Incharge "Send test print to Printing", Transfer returns the sample to the Incharge, photos Incharge→Admin→customer as hand-offs on send/forward, customer Approve/Request changes in chat, Admin "✓ Customer approved", then make all sizes → normal production); Admin "Test print needed" checkbox (default on) on the first send to the Filing Incharge; TEST PRINT tags for production; Inbox reasons; customer steps Received → Test print → Your approval → In production → Dispatched; notification wording; designer hints (one size / all sizes). T006 (order chat pictures on the office share, copy to cloud only when Admin forwards to the customer) still to do.

## Outcome

- Impact: test print workflow in place end to end (pictures still go via cloud until T006)
- Tests: unit pass; e2e for the path not written yet
- Files: listed above
- Next prompts: T006 share storage for order chat pictures; T008 e2e; commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
