---
id: 0373
title: Order notes per article
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order","wizard","notes","sub-orders"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order.ts
 - src/lib/requests/schemas.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/requests/OrderWizard.tsx
tests:
 - tsc + eslint clean; unit 437 passed
---

## Prompt

order to toot toot kr alg alg ata he , to comment bhi to alg alg hone chahhiye hen na ? ek hi comment sb pr nhi lgna chhaiye shayad:?

(follow-up after proposal: ok — per-article Notes box, no overall note)

## Response snapshot

Order wizard: one optional "Notes" box on each article card (PickCategory.orderNote, max 2000); the single order Notes
box and its review line removed; review table gets a Notes column. Server: each part OR-n-k gets its own article's
note (request.notes + Submitted history note). Old drafts: their one note moves to the first article.

## Outcome

- ✅ Impact: each part shows only its own note
- 🧪 Tests: tsc + eslint clean; unit pass
- 📁 Files: listed above
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
