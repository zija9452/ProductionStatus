---
id: 1599
title: Sample order feature plan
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

explore my whole project , and mjhe sample bnwana he field , sample me customer pas sample order ka tab ho , whn se wo ref pic de ske or text box de do , k wo jitni bhi info dalna chahe bs , koi category nhi , koi kch nhi customer ki trf se , isi trha admin bhi sample order create kr ske , then wo sample order admin pas aye ga approval k liye , then admin dekh kr approval de ga , then is ek proper is sample se link Mr bne ga , ya jo k sample me hi count kren e lekin flow mockup jesa hoga , mockup approve k bd order place nhi kre ga , blke bs a jaye k hogya approve phr usi ko hm production me den ge to, same flow order jes ahoga us ka , admin pas aya then incharge , then designer then checker , then again icharge then production me or agy ka flow , or id Sample ki hi dalen gi in pr . ye kese hoga / plan ?

## Response snapshot

Explored request schema (request table, MR/OR codes, holders), mockup-flow and order-flow state machines, portal tabs. Proposed plan: new request type "sample" with its own code SR-00001 on every step; portal tab "Sample request" (pictures + one text box), Admin "+ New sample" for a customer; Admin approval (approve / ask / decline); design part reuses mockup flow (Admin → Mockup Incharge → Designer → Incharge → Admin → customer approves), no order placed; then Admin sends it to Filing, reusing order flow (Filing Incharge → Designer → Checker → Incharge → production stages → shipment). Asked open questions: sizes/quantity, who approves the design, test print, invoice/charge, separate lists/reports. Next: /sp.specify after answers; suggested ADR for "sample as a request type".

## Outcome

- Impact: plan only, no code
- Tests: none
- Files: none
- Next prompts: owner answers questions; then spec 020-sample-request
- Reflection: reuse existing request table and both state machines keeps the change small

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
