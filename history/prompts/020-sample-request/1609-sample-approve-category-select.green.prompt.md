---
id: 1609
title: Sample approve category select
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","ui"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SampleDecision.tsx
tests:
 - none
---

## Prompt

Approve SR-00001
✕
Choose each product the sample needs. Each one becomes an article with its own mockup.

Product 1
✕
Product

Jersey
Style

Basketball V-Neck Neck
What changes (Optional)
e.g. chest 2 inches bigger, new collar

Product 2

 , is me category ?? wo choose nhi ?

## Response snapshot

Added a Category select before Product (Category → Product → Style in three boxes side by side, one column on phones). Product lists only that category's products; a category or product with only one choice fills the next box itself.

## Outcome

- Impact: Approve pop-up has Category
- Tests: tsc PASS, eslint PASS
- Files: SampleDecision.tsx
- Next prompts: Make sample order
- Reflection: matches catalog order

## Evaluation notes (flywheel)

- Failure modes observed: category was only an optgroup heading
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
