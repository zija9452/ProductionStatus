---
id: 0179
title: Change request visible to Admin
stage: green
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["change-request","inbox","bugfix"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/work/WorkList.tsx
tests:
  - npx tsc --noEmit (pass)
  - eslint WorkList.tsx (pass)
---

## Prompt

ye approved k bd ki req ayen gi kahn ?? nhi a rha he idhr

## Response snapshot

The DB had the request (MR-1001, Article 2, approve Rev 4, sent twice). It was in Admin's Inbox, but the reason chip said "Incharge message" because inchargeMessage came first, and Article 2's card was closed, so the Accept/Decline box was hidden. Fix: "Change requested · N approved article(s)" now comes right after "Customer message", and on Admin's panel the articles with a change request open first (startOpen).

## Outcome

- ✅ Impact: Admin sees change requests in the Inbox and on the open article card
- 🧪 Tests: tsc, eslint
- 📁 Files: WorkList.tsx
- 🔁 Next prompts: owner checks MR-1001 in Inbox
- 🧠 Reflection: the order of reason chips hides newer reasons

## Evaluation notes (flywheel)

- Failure modes observed: lower-priority reason label masked the new one
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
