---
id: 1604
title: Sample request spec
stage: spec
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: /sp.specify
labels: ["sample","spec","workflow"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/020-sample-request/spec.md
 - specs/020-sample-request/checklists/requirements.md
tests:
 - none
---

## Prompt

1. no in sample , 2. ye admin decide kre ga inv pr , tm bna dena inv me amount dal dena , admin chahe ga to discount me dal de ga ise , 3, yes its necessary

(then /sp.specify 020-sample-request with the full owner decisions: request tab with pictures + one text box, Admin "+ New sample", own SR code on every step, Admin approve/ask/decline with size spec + style on for that customer, several products per sample, mockup flow, Admin or customer approves design, no customer order, Admin makes sample order with pieces/sizes and required fabric, full order flow to shipment, no test print, invoiced like an order with price-list amount and optional discount, Sample tag, Samples list, reports count separately)

## Response snapshot

Wrote specs/020-sample-request/spec.md on main (no branch, as earlier features): 5 user stories (request; Admin approve/ask/decline with products from switched-on styles; mockup flow and design approval; sample order with sizes + fabric through full order flow without test print; billing, Samples list, reports), 16 FRs, edge cases, entities, 5 success criteria, assumptions, out of scope. Checklist all pass, no clarification markers.

## Outcome

- Impact: spec ready for /sp.plan
- Tests: none
- Files: spec.md, checklists/requirements.md
- Next prompts: /sp.plan (or /sp.clarify to confirm assumptions)
- Reflection: kept on main per project habit instead of creating a branch

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): checklist PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
