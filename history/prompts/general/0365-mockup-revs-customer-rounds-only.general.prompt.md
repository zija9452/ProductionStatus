---
id: 0365
title: Mockup Revs customer rounds only
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 015-revision-cleanup
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup","revisions","cloud-delete","band"]
links:
  spec: specs/015-revision-cleanup/plan.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/articles.ts
 - src/lib/domain/rev-stamp.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/queries.ts
 - src/lib/storage/index.ts
 - src/lib/storage/provider.ts
 - src/components/requests/chat.tsx
 - src/components/requests/ArticleRevisions.tsx
 - src/components/ui/Gallery.tsx
 - tests/unit/articles.test.ts
tests:
 - npx vitest run tests/unit (437 passed)
---

## Prompt

1.ok , 2.ok he bs ref reh jayen na chats me bhi likha ajye k back ho gyi , 3. sb data delete kr do all [ics nbhi sb test data he mockup and order ka, 4.yes code remove kr do qk ab rev nmb se hi dekh len ge na

## Response snapshot

Built 015: mockup versions are whole numbers only (customer rounds); designer submit marks the article's unsent
pictures provider "replaced" (row kept, key cleared) and deletes the cloud files nobody else uses; chats show
"↩ sent back · pictures replaced by the next ones"; Earlier revisions hide replaced Revs; staff card shows
"sent back N times in all"; band "J&S · MR · A1 · Rev n" without #code. Listed all test data (MR-1001..1003,
OR-1001-1..4, OR-1002-1..2, OR-1006-1) and asked for a clear yes before deleting.

## Outcome

- ✅ Impact: 015 built; data delete waits for owner's yes
- 🧪 Tests: unit suite 437 passed; tsc + eslint clean
- 📁 Files: listed above
- 🔁 Next prompts: owner confirms delete list (+ number reset?), browser check
- 🧠 Reflection: deleting rows would have broken chat history; marker rows keep the reference

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): unit PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
