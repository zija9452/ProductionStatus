---
id: 0385
title: Test print on After approval page
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","after-approval","admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/change-history.ts
 - tests/unit/tp-change-history.test.ts
 - src/lib/requests/customer-approvals.ts
 - src/app/(staff)/app/layout.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/work/AfterApprovalChanges.tsx
tests:
 - tests/unit/tp-change-history.test.ts (2); unit 453 passed; tsc + eslint clean
---

## Prompt

\tp approved , aafter approval changes req asked cutomer , so is ka data nhi ata he admin k pas ? jese ata tha mockup ka ,

(follow-up after proposal: ok)

## Response snapshot

After approval now also lists test print change requests. In review: order code, 🧪 Test print · article, approved
TP Rev and asked TP Rev pictures, the ask, waiting time, Open order →, Review → reply + Decline / ✓ Accept (same as
the order panel's decision). Resolved: the record (asked, result: TP Rev n approved / New test print / Declined /
Replaced, Admin's reason and name, asked → decided time). "🧪 Test print" chip on both tabs; tab counts and the
sidebar count include them. Pairing rule tpResolvedChanges in change-history.ts with tests.

## Outcome

- ✅ Impact: Admin sees and records test print change requests like mockups
- 🧪 Tests: unit pass
- 📁 Files: listed above
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a

## Follow-up

- "ui bhi same an consistent" -> one Customer box per customer with MR blocks and order blocks (same head: code, title, Open MR / Open order), test print rows laid out like article rows ("🧪 Test print · article"), decision box in the same red style as ChangeDecisionBox (Decline asks why; Accept with optional message).
