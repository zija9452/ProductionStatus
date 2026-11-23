---
id: 0169
title: Next Rev after customer changes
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

customer ne 2 pr tag kia , to ye ab is ki rev 3 hogi ?

## Response snapshot

Yes. articleVersions() (src/lib/domain/articles.ts) bumps the whole number on a customer's changes, so the next pictures of Article 2 are Rev 3. If Incharge/Admin then send them back, the team redo is 3.1 (staff see it; the customer still sees Rev 3).

## Outcome

- ✅ Impact: confirmed numbering rule
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
