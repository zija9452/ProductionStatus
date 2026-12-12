---
id: 1610
title: Sample approve mockup-style cards
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","ui","consistency"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/ProductPicker.tsx
 - src/components/requests/MockupWizard.tsx
 - src/components/work/SampleDecision.tsx
 - src/app/(staff)/app/sample-actions.ts
tests:
 - none
---

## Prompt

wese hi cards nazar ayen jese mockup k wakt aty hen category then product then article

## Response snapshot

Moved the mockup wizard's picker (Select category chips → Select article tiles with style count and ✓) to a shared ProductPicker.tsx; the mockup form uses it unchanged. The Approve pop-up now uses it: a tile adds an article card (Article n · Category, product name, Remove, Style select, What changes), like the mockup form. Catalog is the customer's own (only styles on for them).

## Outcome

- Impact: same picker and cards as mockups
- Tests: tsc, eslint, unit run
- Files: see list
- Next prompts: Make sample order
- Reflection: shared component keeps both screens identical

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): see output
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
