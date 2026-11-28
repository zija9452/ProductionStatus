---
id: 0946
title: Snapshot missing sizes case
stage: plan
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "data-snapshot", "architecture"]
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

dono hon ge , lekin ab ek case ye bhi he k order bn gya lekin hm ne pattern me width height nhi di to phr wo to empty le lega ?? or hm ne bd me enter ki values to ??

## Response snapshot

User approved both parts (spec-size snapshot + frozen consumed). For the empty-W×H case, recommended changing the snapshot moment: an order's sizes follow the style live until the order goes through Printing, then are copied and locked (sizes are actually used at Printing). Values entered/corrected before Printing apply automatically. Gaps still empty at lock time stay "not measured" and are filled from the style later when entered (fill-only, never overwrite). Shortfalls use the order's locked sizes. Consumed paper frozen at Printing, fabric kg + margin at Transfer/Cutting; a figure frozen with gaps is recomputed once when the gap is filled. Asked for confirmation before writing the spec.

## Outcome

- ✅ Impact: Design refined; awaiting confirmation
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: confirm design → /sp.specify
- 🧠 Reflection: locking at Printing removes the "submit vs confirm" question

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
