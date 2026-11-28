---
id: 1006
title: ZKTeco Friday midday punches
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read-only script in scratchpad, deleted)
tests:
 - none
---

## Prompt

nhi lunch me kia to out , dekho friday wale din hota he punch dupher me ?' lrko ka ?

## Response snapshot

Read all records from the MB20 (read-only). Fridays: 3049 person-days, 2871 with 2 punches, 36 with 3, 141 with 1; only a handful of middle punches at 12–14h. So staff do not punch out/in for Friday prayer; Friday looks like other days. Rule confirmed by owner: any punch while inside = out (lunch out = out). Proposed: after dropping repeats within 5 min, odd count today = inside, even = out. Noted punches at ~01:00 (overtime past midnight) that belong to the previous day.

## Outcome

- ✅ Impact: Friday pattern checked; access rule settled (toggle by punch count)
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: midnight overtime rule, sync method
- 🧠 Reflection: device has no in/out state, so the count decides
