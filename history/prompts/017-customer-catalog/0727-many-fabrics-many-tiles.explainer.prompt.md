---
id: 0727
title: Many fabrics many tiles
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

mtlb fabric zyada hon ge to tile zyda hon ge ?

## Response snapshot

Yes. With no fabric chosen there is one tile per fabric in the list, wrapping about 5 to a row, so 12 fabrics give 3 rows above the table. Choosing a fabric shows only its tile. Offered three options:
1. Keep it as it is.
2. Show only the top 4 by kg plus "+8 more fabrics" that opens the Fabric filter (recommended).
3. No tiles until a fabric is chosen, with a note to choose one.

## Outcome

- ✅ Impact: explained; awaiting choice
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner's choice
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
