---
id: 1608
title: Sample Admin approve and decline
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","admin","workflow"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/sample-actions.ts
 - src/components/work/SampleDecision.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/components/requests/RequestTable.tsx
 - src/lib/domain/history-kind.ts
 - src/lib/domain/request.ts
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/workflow.ts
tests:
 - tests/unit/sample-request.test.ts
---

## Prompt

customer ne de di he req , ab admin approve or reject kahn se krega ? admin super admin dono ?

(then) cotinue

## Response snapshot

Part 2: in Samples (or Inbox) the sample's side panel shows a "Sample request" box for Admin (Super Admin too, both act as Admin) with "✓ Approve…" and "Decline…". Approve pop-up: one or more products (Product grouped by Category → Style, only styles on for that customer; optional "What changes"); each becomes an article (own design after the reference pictures), staying with Admin; then Admin uses Assign To… as for any mockup. Decline pop-up: reason; sample closed (at cancelled), customer sees "Declined" with the reason and a link to send a new one. Ask: the existing customer-chat question is allowed before approval. History kinds sample_approved / sample_declined.

## Outcome

- Impact: part 2 done
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: part 3/4 design approval → Make sample order
- Reflection: Approve leaves it like a freshly sent mockup, so the existing article flow takes over

## Evaluation notes (flywheel)

- Failure modes observed: tool call interrupted once; edits had landed
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): browser check when owner asks
