---
id: 0184
title: Reopen for customer, one approval
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["change-request","reopen","approval"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/requests/workflow.ts
  - src/lib/requests/queries.ts
  - src/lib/domain/articles.ts
  - src/lib/domain/channels.ts
  - src/lib/domain/notifications.ts
  - src/app/(staff)/app/work-actions.ts
  - src/components/requests/ArticleDecide.tsx
  - src/components/requests/ArticleRevisions.tsx
  - src/components/requests/CustomerActions.tsx
  - src/components/requests/chat.tsx
  - src/components/work/RevisionReview.tsx
  - src/components/work/AfterApprovalChanges.tsx
tests:
  - npx vitest run (286 passed)
  - npx tsc --noEmit (pass)
  - eslint (pass)
---

## Prompt

ok

(mid-turn) jb rev 3 approved kr dia he admin ne to rev 1 se approved hat jaye na , do ek sath kese approved reh skty hen ,

## Response snapshot

Added "🔓 Reopen for customer" for Admin on every approved article card and in After approval changes. It works with or without a change request and takes an optional message. The article goes back to stage client, open requests are cleared, and the old approvedRev is kept for orders already placed. The customer gets a bell and a chat line ("🔓 After approval · … · open again"). A reopened article can't be ordered again until it is approved. Safety: the customer always sees and answers their last *sent* Rev (lastSentRev), and applyStageDecision approves the last sent picture rev for the customer, not newer unsent pictures. Mid-turn fix: in history only the current approvedRev shows "✓ Approved"; older "Approved" rows no longer mark a Rev as approved.

## Outcome

- ✅ Impact: Admin can reopen any approved article; only one approved Rev shows
- 🧪 Tests: 286 pass
- 📁 Files: see list
- 🔁 Next prompts: browser check; unit tests for reopen
- 🧠 Reflection: approval shown from history rows instead of the item's current state was the bug

## Evaluation notes (flywheel)

- Failure modes observed: stale "Approved" rows showed as current
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
