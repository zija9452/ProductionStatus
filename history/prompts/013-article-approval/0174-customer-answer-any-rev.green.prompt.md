---
id: 0174
title: Customer answers any sent Rev
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["revision-history","customer-portal","approval","rev-tagging"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0045_customer_rev_base.sql
  - src/lib/db/schema/request.ts
  - src/lib/domain/articles.ts
  - src/lib/requests/workflow.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/components/requests/ArticleRevisions.tsx
  - src/components/requests/ArticleDecide.tsx
  - src/components/requests/CustomerActions.tsx
  - src/components/requests/chat.tsx
  - src/components/work/ActionBox.tsx
  - tests/unit/customer-on-rev.test.ts
tests:
  - npx vitest run (284 passed)
  - npx tsc --noEmit (pass)
  - eslint changed files (pass)
---

## Prompt

ab in ko bhi chages de ske customer or approved kr ske ,

(mid-turn) jese agr abhi rev 4 chl rha he , or hm ne customer ko sent nhi kia customer ne or changes bta dii to wo 4 me hi count hon gi, qk hm ne nhi dia tha customer ko

## Response snapshot

Built the customer side of the agreed Rev tagging. Each sent Rev in "Earlier revisions" has ✓ Approve Rev X and Changes on Rev X. Approve works at any time, asks to confirm while newer work is in progress, and keeps the designer's drafts. Changes when the article waits for the customer go to Admin, with base_rev set for an older Rev. While the article is being designed, further changes join the round in progress: they are logged on the last sent Rev (no new Rev number) and appended to stageNote. The designer box shows the tagged Rev's pictures. The history keeps newer revisions after an older one is approved. Migration 0045 applied to Neon.

## Outcome

- ✅ Impact: the customer can approve or change any Rev they were sent
- 🧪 Tests: 284 unit pass, incl. the Rev 4 case
- 📁 Files: see list
- 🔁 Next prompts: Admin changes the approved Rev; Admin phone-record with a Rev choice
- 🧠 Reflection: the version count must follow the Rev the customer saw, not the latest pictures

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
