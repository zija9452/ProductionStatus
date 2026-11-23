---
id: "0107"
title: "E2E article approval full flow"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["e2e", "mockup", "articles", "T019"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - tests/e2e/article-approval.spec.ts
tests:
  - npx playwright test tests/e2e/article-approval.spec.ts (1 passed, 3.1m)
---

## Prompt

ok e2e test run kr lo sirf complete mockup flow pr , hr cheez dekh lo , me ytesting kr chuki hun , all ok , koi change krne se pehle lazmi puch lena
(then) ok

## Response snapshot

New e2e (T019) for the article-wise flow, no app code changed: Admin Assign pop-up (notes forwarded + note) →
Incharge assigns each article to its own designer (badge goes) → designer question lands in the Incharge's Inbox and
leaves on reply → partial submits by two designers → Incharge ↩ / ✓ → version 1.1 → Admin list "(1.1) (1)" and panel
Rev line → select both, send → customer sees whole numbers, approves one, asks changes → Admin/Incharge can only pass
on (customer words forwarded) → designer Rev 2.1 → approvals → "Mockup approved". First run failed on the test's own
expectation (Rev 2 instead of 2.1, the owner's carry-the-point rule); fixed the test, passed. Cleanup left only
MR-1105 and OR-2059.

## Outcome

- Impact: the complete mockup flow is covered end to end.
- Tests: 1 passed (3.1 min). Old mockup-workflow.spec.ts (whole-request flow) is outdated and was not run.
