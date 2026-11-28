---
id: 0966
title: Garment weight depends on fabric
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["garment-weight", "fabric", "gsm", "design-options"]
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

thk he ek pattern he us k width and height de diye hen hm ne , ab us ka ready garment weight den ge , lekin fabric k according to weight change ho jata he na , to ab ??

## Response snapshot

Confirmed fabric is chosen per order line (order_item.fabric), not on the style, so one kg per size cannot be right for all fabrics. Options: A) auto from W×H (no margin) × order fabric GSM + a small per-size "extra" (rib/thread/labels) typed by Admin; B) type the weight once with a reference GSM and scale by order GSM ÷ reference GSM; C) a kg box per size × fabric. Recommended A (W×H and GSM already exist, nothing new to maintain per fabric; Admin can check against one real weighed piece). Asked the user to choose before any change.

## Outcome

- ✅ Impact: Options presented; awaiting choice
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user picks A/B/C
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
