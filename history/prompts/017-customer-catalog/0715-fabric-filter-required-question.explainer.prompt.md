---
id: 0715
title: Fabric filter required question
stage: explainer
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "filters"]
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

fabric lazmi select krna he . , qk hr fabric alg hen to kitna estimate lge ga hr fabric ka alg hona chhaye he na ? nhi ?

## Response snapshot

Yes, each fabric's estimate must be separate, and it already is. The totals line above the table gives each fabric's kg on its own (e.g. "Polyzone 160 GSM: 18.9 kg · Micro mesh 140 GSM: 6.2 kg"); kg of different fabrics are never added together. Each order row also shows its own fabric and kg. So choosing a fabric is not required. With no fabric chosen, every fabric shows separately at once, which is a handy full picture. Choosing one filters to just that fabric. Offered two options: make it required (the list stays empty until a fabric is chosen), or keep it as it is (recommended). Asked the owner to choose.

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
