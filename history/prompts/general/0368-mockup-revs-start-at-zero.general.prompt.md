---
id: 0368
title: Mockup Revs start at zero
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 015-revision-cleanup
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup","revisions"]
links:
  spec: specs/015-revision-cleanup/plan.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/articles.ts
 - src/components/requests/chat.tsx
 - src/lib/domain/rev-stamp.ts
 - tests/unit/articles.test.ts
 - PROGRESS.md
tests:
 - npx vitest run tests/unit (437 passed)
---

## Prompt

acha rev me 0 se sart ho rev 0 , rev1, rev2 , is trha se , or back thk he

## Response snapshot

Mockup article versions (articleVersion, nextVersionOf, nextVersionAfter) now count from 0, so every screen, chat
caption and picture band shows Rev 0, Rev 1, Rev 2. Test prints and order print files unchanged. Tests updated.

## Outcome

- ✅ Impact: mockup Revs from 0 everywhere
- 🧪 Tests: unit 437 passed; tsc + eslint clean
- 📁 Files: listed above
- 🔁 Next prompts: test print Rev from 0 too?; browser check; commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
