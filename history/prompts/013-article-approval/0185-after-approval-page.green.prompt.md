---
id: 0185
title: After approval sidebar page
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["change-request","admin","sidebar","ui"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/nav.ts
  - src/components/ui/nav-icons.ts
  - src/lib/requests/lists.ts
  - src/app/(staff)/app/layout.tsx
  - src/app/(staff)/app/[[...page]]/page.tsx
  - src/lib/requests/customer-approvals.ts
  - src/lib/requests/queries.ts
  - src/lib/requests/notifications.ts
  - src/lib/requests/workflow.ts
  - src/lib/domain/articles.ts
  - src/lib/domain/channels.ts
  - src/lib/domain/notifications.ts
  - src/components/requests/ArticleDecide.tsx
  - src/components/work/AfterApprovalChanges.tsx
  - src/components/work/RevisionReview.tsx
  - src/components/work/WorkList.tsx
  - tests/unit/nav.test.ts
  - tests/unit/customer-on-rev.test.ts
tests:
  - npx vitest run (286 passed)
  - npx tsc --noEmit (pass)
  - eslint (pass)
---

## Prompt

after approval ka tab hi alg kr do , side bar me , ta k separate rhe , or is ki notification bhi ayen side bar k sath count bhi rhe , or ye to he hi sorf admin k liye or direct ye option na aye k accept sent to incharge , blke ye button ho k Reopen this MR .

(mid-turn) or is page ko professional kro , ui friendly rkho  k multiple customer with different multiple mockup ko handle kr sken

(mid-turn) C:\Users\Administrator\Pictures\Capture.PNG kia ye ui professional and eye catching he ? ye production me use kren e hm ??

## Response snapshot

- New Admin-only sidebar item "After approval" (after With customers), with a count and its own page. It was removed from With customers and from the Inbox.
- The bell for a change request opens /app/after-approval?q=MR-code.
- "Accept · send to Incharge" is gone. A change request now offers Decline, 🔓 Reopen this MR, and ✓ Approve Rev N (only on "approve another Rev" requests).
- Reopen with changes: the article comes to Admin with the customer's changes (logged as "Customer requested changes" on the last sent Rev, base_rev set), and Admin sends them on as usual.
- Reopen without changes: the article goes back to the customer.
- The page was rebuilt for many customers and MRs: search, filter chips (All / Approve another Rev / Changes / Order placed), customer → MR groups, compact rows with thumbnails (approved Rev → asked Rev), a waiting time, and a Review button that opens the decision box.
- Screenshot reply: that was the old version (duplicate Reopen buttons, no pictures, no search), so it was not ready for production. Replaced.

## Outcome

- ✅ Impact: change requests have their own page and count; there is no direct send to the Incharge
- 🧪 Tests: 286 pass (nav test updated)
- 📁 Files: see list
- 🔁 Next prompts: owner checks the new page in the browser
- 🧠 Reflection: a python slice cut ChangeRequestBox once; restored

## Evaluation notes (flywheel)

- Failure modes observed: an over-broad text slice deleted a component (caught by tsc)
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
