---
id: 0167
title: Customer revision history while in design
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["revision-history","customer-portal","bugfix"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/requests/ArticleRevisions.tsx
tests:
  - npx tsc --noEmit (pass)
---

## Prompt

customer rev 3 bheja he ab , to us k pas rev 1,2, to show hoty rhe na revision hitsory me , wo q ghayab kr diye hen status changes pr a gya he , lekin revision hoistoty q nhi he

## Response snapshot

Cause: after the customer asks for changes the article leaves "client" stage, so ArticleWork returned null on the customer page and the revision history went with it (MR-1001: Rev 1 & 2 sent, changes on Rev 2, article now with Admin). Fix: on the customer page, an article back in design now shows "Your mockups so far (N)" — every revision sent to them, with pictures and their change notes. ArticleHistory got an `all` prop (don't skip the latest).

## Outcome

- ✅ Impact: customer keeps seeing earlier mockups while a new one is made
- 🧪 Tests: tsc pass
- 📁 Files: ArticleRevisions.tsx
- 🔁 Next prompts: owner checks MR-1001 on the customer page
- 🧠 Reflection: hiding the current mockup must not hide the history

## Evaluation notes (flywheel)

- Failure modes observed: early return dropped the history block
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
