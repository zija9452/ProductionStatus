---
id: 0634
title: Shipment pictures user plan
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "roles", "pictures", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0634-shipment-pictures-user-plan.general.prompt.md
tests:
 - none (plan only)
---

## Prompt

ok , we need to add one more user account for shipment pictures , is me wo req show hon gi jo shipment create ho gyi hon , or jb shipment picture ka ye user picture upload kr k saved kr de ga to yhn se req remove ho jaye gi , or wo pic to shipment me show bhi hon gi obv , ok , so is k cols hon ge "shipment id , client name , date (shipment create ki jo hm picker se dete hen shipment me ) , courier company , box # , box weight , tracking number , box total qty ) , or is pr click kre ge side bar open ho gi , then whn shipment id , customer name , shipment pics attached krne ka , 2 shipment ki pictures hen wo ,a lg alg whi option de dena,

## Response snapshot

Plan only, no code changed. The `shipment` table already has the `photo` and `box_image` columns, and ShipmentView
already shows them ("Not added yet"). Plan: a new role `shipment_photos` (DB enum value + ROLES + roleName + validateRoles
like Camera), sidebar "To photograph" and "Saved pictures" pages, a list with the 8 requested columns, a side panel
with Shipment ID, customer and two separate upload boxes (Shipment picture, Box image), signed direct upload like Camera,
one Save that needs both, after which the shipment leaves the queue and shows the pictures in Shipment and Admin.
Asked to confirm before building.

## Outcome

- ✅ Impact: plan presented, waiting for approval
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: build after approval
- 🧠 Reflection: the picture columns already existed, so no new table is needed

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
