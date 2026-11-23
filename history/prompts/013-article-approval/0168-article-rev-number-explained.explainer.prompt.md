---
id: 0168
title: Article Rev number explained
stage: explainer
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["revision-number","explainer"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

Article 2 · Jersey · Crew Neck Jersey #2 · Rev 2 · changes:
mnkn njkn kjn ye rev 3 hoga na , 2 q a rha he , kia ye static hen ?

## Response snapshot

Not static: chat.tsx:64 computes it with articleVersion(). MR-1001 "Rev 3" is the request-wide submission counter (Aqsa Rev 1, Muskan Rev 2 for another article, Aqsa Rev 3). Article 2 got pictures only twice (request rev 1 and 3) → its own Rev 1 and Rev 2; the customer's changes were on Rev 2, next mockup will be Rev 3. Offered option to show request number instead.

## Outcome

- ✅ Impact: clarified per-article numbering
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner decides whether to keep per-article Rev
- 🧠 Reflection: request-level "Submitted Rev N" in history confuses with article Rev

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
