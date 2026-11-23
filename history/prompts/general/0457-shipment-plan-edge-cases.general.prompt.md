---
id: 0457
title: Shipment create plan and edge cases
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "plan"]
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

ok , now explore my whole project and is me mjhe shipment pr wroking krni he ab , flow ye hoga k shipment k page me ek button hoga +ADD ka jis ko click krne se whi ek form open hoga side panel se, C:\Users\Administrator\Pictures\s1.PNG , C:\Users\Administrator\Pictures\s2.PNG , is me ye hon ge , or pic ka optio rkhna db me , lekin idhr nhi dena , qk us k liye alg se user bna kr kisi or ko assign kren ge ye kam , to  and new pr click krne se ye flow hoga C:\Users\Administrator\Pictures\s3.PNG , jb tk client na select kr len ye new nhi aye ga , or is new pr usi customer k saray orders show hon ge order ref me , save pr order shipment me saved ho jaye ga , or is k bd or bhi isi shipment box me or order bhi isi customer k add krwa skty hen hm , jb ek box me chla gye total qty thi order ki 20 , to 18 box numb 1 me chle gye to usi order ki qty 2 dikhe gi next me , thk he ?? or agr ek hi shipment me alg alg kr k kr dia to phr ek hi merge ho jayen ge wo , lekin sh id alg hui to partial me dikhana hen , edge cases discuss kr and plan bhi

## Response snapshot

Plan: tables shipment (SH-1001 seq, customer, date, courier, tracking, boxes, weight, photo column without UI, status draft/dispatched) and shipment_item (shipment, order part, qty; unique per shipment+part so same-shipment adds merge). Couriers as an Admin list. Remaining qty = sheet pieces − shipped qty; Partial is derived (order in 2+ shipments), no Y/N toggle; Qty field instead. Order leaves Packed when remaining is 0. Edge cases listed (client lock, qty bounds, concurrency lock, shortfalls, parts OR-n-k, remove item, draft vs dispatch, old Shipment/early-dispatch flow, add-on "done"). Asked: Box # meaning, Save vs Dispatch step, shortfall rule.

## Outcome

- ✅ Impact: plan ready for owner answers
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner answers 3 questions, then build
- 🧠 Reflection: s3's Is Partial toggle is redundant once qty is tracked

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
