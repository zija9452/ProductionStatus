---
id: 0684
title: Customer catalog plan revised
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "customer", "size-specs", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (plan only; checked src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx tabs)
tests:
 - none
---

## Prompt

mjhe admin me nhi chahiye he , qk hr customer ka apna hota he , ya to admin ui se hide kr do , db me rehne do , or jis ka nhi he , wo mockup nhi de skta bs , or jo hm admin se krte hen is me global wale nazar ayen , hn global wala yhi need hogi hide nhi krna ui se admin ki

## Response snapshot

Revised plan, as I understood it:
- The global catalog stays visible in the Admin catalog tabs, unchanged, with no sizes, dims or GSM.
- Customer catalog rows stay out of the Admin catalog lists. They live only in the DB and on that customer's own page, which already has a Size Specs tab that would become the customer's catalog.
- The customer catalog holds categories, products, styles, parts, sizes, width and height per part and size, and fabric with GSM.
- There is no fallback to global: a customer with no catalog of their own cannot submit a mockup, and sees a message instead.

Asked: should the customer catalog be edited on the customer page or somewhere else; copy from global or always blank; GSM per style or per part; unit inch or cm.

## Outcome

- ✅ Impact: plan narrowed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: answers, then spec and implement
- 🧠 Reflection: the message contradicted itself on hiding global; read the last clause as final and confirmed it

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
