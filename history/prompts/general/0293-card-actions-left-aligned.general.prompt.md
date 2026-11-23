---
id: 0293
title: Article card buttons left aligned
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","buttons","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/ArticleDecide.tsx
 - src/components/work/RevisionReview.tsx
 - src/components/requests/TestPrintCard.tsx
tests:
 - npx tsc --noEmit
 - npx eslint (changed files)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG me ye buttons ki bt kr rhi hun , jo right pr hen . kia ye left or nhi hone chahiye the ?? qk pics left se start hen na

## Response snapshot

Agreed: in-card action rows follow the left-aligned pictures. All article-card button rows (ArticleAnswer, change request, change decision, reopen, PassOn, test print approve) now left aligned with the main action first, Cancel last. Dialog footers stay right. Applies to customer and staff cards.

## Outcome

- ✅ Impact: buttons under pictures on the left; not under the chat drawer
- 🧪 Tests: tsc/eslint clean; browser check pending
- 📁 Files: 3
- 🔁 Next prompts: chat bubble buttons still right
- 🧠 Reflection: rule = card actions left, pop-up footer right

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
