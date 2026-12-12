---
id: 1618
title: Sample Admin approves design
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","workflow","approval"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/history-kind.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/RevisionReview.tsx
 - src/components/requests/CustomerActions.tsx
 - src/lib/requests/queries.ts
 - src/lib/domain/request.ts
 - src/components/work/WorkList.tsx
tests:
 - none
---

## Prompt

ab khud approve krna he mockup to admin ne, kese hoga ?

(mid-turn) or ye sirf hoga kis me ?? super admin me or sample me bs , thk he ??

(mid-turn) nhi dono admin me ho

## Response snapshot

Samples only, Admin and Super Admin: a "✓ Approve design" button above "Send to customer / ↩ Changes" on each sample article waiting with Admin. Server: reviewArticles approveNow (admin role, sample only) → applyStageDecision moves the article straight to approved (approvedBy admin), history "Design approved by Admin" (new kind sample_design_approved, text column, no migration). Last article approved → chat line "Every article of the sample design is approved. We make your sample now." Samples never offer the customer "Place order" and are left out of the order wizard's approved mockups; staff lists say "Design approved" instead of "Approved by customer".

## Outcome

- Impact: Admin can approve a sample's design without the customer
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: Make sample order (sizes + fabric → production)
- Reflection: one flag on the existing article decision path

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
