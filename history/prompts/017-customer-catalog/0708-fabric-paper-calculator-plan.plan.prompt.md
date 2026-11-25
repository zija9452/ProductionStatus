---
id: 0708
title: Fabric paper calculator plan
stage: plan
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "paper", "weight", "overview", "plan"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (plan only)
tests:
 - none
---

## Prompt

cutting margin hoga weight nikalne k liye , ek panel se duisre panel k beech , yani 0.5 width and 0.5 height , lekin ye admin decide kre ga, or universal hoga , jese hmy exact weight pta chl gya he , ab hm ne ek search bnana he overview me , k ek order select kren to kitna fabric lega ek order then wo hm usi se margin puch len wastage ka per panel height and width ka , kese ?? phr hm bta ty hen k kitna fabric lge ga , isi trha search hoga side panel se kr lena filter wala search hoga , fabric se k fabric alg hon ge orders k to sirf selected fabric k orders show hon , ya jese bhi recommended ho , then paper kitna lge ga , fabric kitna lge ga , fabric kg me , or paper meter me btana he , kese kro ge ?plan short me

## Response snapshot

Short plan:
1. Admin → Settings: one universal cutting margin (width + height, in inches, default 0.5 / 0.5).
2. Keep the GSM as a number on each order line, alongside the "Polyzone 160 GSM" text.
3. For each order line, per size and per panel: (W + margin) × (H + margin) × qty gives the area. Fabric kg = area m² × GSM ÷ 1000. Paper meters = area ÷ the paper roll width.
4. Overview gets a "Fabric & Paper" panel with side filters: Fabric (required, first), Customer, Status, Date. Tick one or more orders to see each order's fabric kg and paper m and the total, with warnings for missing widths/heights or styles.

Questions:
- Is the margin added once to each panel's width and height?
- Where does the paper roll width come from?
- Which orders: pending only, or all?
- Should open shortfall pieces count?

## Outcome

- ✅ Impact: plan for approval
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: answers, then build
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
