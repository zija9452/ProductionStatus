---
id: 0980
title: Shipment plan report outline
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "planning"]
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

ab hmy bnana he shipment plan report nikalni he , ye bhi reports page pr hi hoga , jis trha pending order ki list bnti he na wese hi hogi bs , is me "C:\Users\Administrator\Downloads\WhatsApp Image 2026-11-28 at 12.36.41 PM.jpeg"    ye section hon ge , basically hmy bnai he shipment plan kl aj hmy kia kia report nikalni he kia aj jaye gaa, mtlb k use hmy packin me bhejna he ta k us ki shipment bn ske , so sb se pehle section he rush and super rush ka , aese order jo rush me customer ki trf se , phr hm customer selct kren to us k rush or super rush k orders a jayen , acha is me multi customer bhi selct kr sken hm , then isi trha deadline wale orders ajayen jis ki deadline kareeb hon mtlb courier ka hmara time he 7 days to hmara rush deadline 8-9 days hoga , current date se date agr 8-9 day ki ho to wo idhr a jaye customer k , and ofc jo uper select kr chuke hen wo orders na ayen idhr , then 1 week after approval is me bhi same customer multi selcy and customer ka wo data jb order aya he or us k bd one week guzar gya he (is me condition he . 1: test print he agr order me to test print approved k 7 days bd k order , 2: confirmation hui he to confmation k bd k orders or confirmation wale order show krna but bta dena date k is ko conformation approved hui thi customer ki trf se ) . or last me saray customer wise search filetr me hi remainig orders , btao short me kia kro ge ??

## Response snapshot

Short plan: new "Shipment plan" report on Reports page, like pending orders. Four sections top to bottom (Rush/Super Rush, Deadline within 9 days, 1 week after approval, Remaining), each with multi-customer pick and order checkboxes ("Add to SP"); an order picked above is hidden below. Approval date = test print approved date, else confirmation answered date (shown), else order date. Weight per order and total from Ready Garment Weight. Generate → PDF/Excel. Open questions: Super Rush does not exist (only Rush/Normal), which orders are eligible (not yet shipped), where "approval" date is recorded.

## Outcome

- ✅ Impact: Plan proposed; awaiting answers
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: answers, then implementation
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
