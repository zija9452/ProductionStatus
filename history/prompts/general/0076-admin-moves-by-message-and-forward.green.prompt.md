---
id: 0076
title: Admin moves by message and forward
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["workflow","chat","admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ChatPanel.tsx
 - src/components/work/StaffChat.tsx
 - tests/e2e/mockup-workflow.spec.ts
tests:
 - vitest 235 passed (2 new); tsc, eslint clean
---

## Prompt

aksar forward hi hin gi , to back to incharge send mockup to customer bitton hta do , unnecessary hen ye

## Response snapshot

Removed Admin's "Send mockup to customer" and "↩ Back to Incharge" buttons (buttonMoves). Admin works by message/forward: forwarding the reviewed revision to the customer sends the mockup (previous rule); a message or forward to the Incharge while Admin reviews sends it back with that reason (sendsBackToIncharge, enforced in sendStaffMessage and forwardToChat). "Send to Mockup Incharge" (first hand-over) stays. e2e: Admin sends the mockup via Forward.

## Outcome

- Impact: Admin's chat has only Send; moves follow from what Admin sends
- Tests: unit pass
- Files: listed above
- Next prompts: browser check
- Reflection: Admin can't send a plain note to the Incharge during a review without returning it

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
