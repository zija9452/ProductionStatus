---
id: 1603
title: Sample short flow
stage: plan
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sample","planning","workflow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

acha wo lazmi den ge sample approved to product catalog k liye hm den ge lazmi spec or on kren ge usi customer k liye whi , so phr mockup bne ga , or ye admin hi bnaye ga k kitne mockup bnwane hen sample k , then wo jayen mockup flow se wapis aye ga admin pas to ye ab admin pr he wo chahe to admin to khud approve kr de kr de to order bna le jese M size ka , chahe to customer ko sent kr den , then wo order flow se guzre ga pura ab short me flow btao

## Response snapshot

Short 6-step flow: 1 request (customer or Admin: pictures + text), 2 Admin approval with size spec + style on for that customer, 3 Admin decides how many mockups (products), 4 mockup flow (Admin → Mockup Incharge → Designer → Incharge → Admin), 5 Admin approves himself or sends to customer, 6 Admin makes the sample order (pieces/sizes) → full order flow → production → shipment; SR code throughout. Still open: test print, price, fabric.

## Outcome

- Impact: plan decisions only
- Tests: none
- Files: memory sample-request-planned.md updated
- Next prompts: open questions; then spec 020-sample-request
- Reflection: sample = request → mockups → order, all under one SR code

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
