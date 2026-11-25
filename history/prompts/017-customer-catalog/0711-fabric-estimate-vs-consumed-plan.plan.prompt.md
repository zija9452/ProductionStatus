---
id: 0711
title: Fabric estimate vs consumed plan
stage: plan
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "weight", "shortfall", "plan"]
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

ok ,a bhi paper ko hold on pr rkho , pehle fabric ka kr lete hen , thk he ?or do trha k search bnen ge shayad , ek approx ka k order aya to hm andaza lga sken k kitna fabric consume hoga, or ek jo transfer se guzar chuke hon un ka or us me shortfall bhi count hogi , lekin is me cases hen , k jb tk shortfall me hoga piece tb tk ka rkhna he ya dispatch ka ?? ye kese aye ga ??

## Response snapshot

Paper is on hold and fabric comes first. Proposed two views on one Overview panel:
- **Estimate**: orders not yet transferred, using ordered pieces × panel area (with the margin) × GSM.
- **Consumed**: fabric that has actually been used.

Recommended rule: fabric counts the moment pieces pass Transfer, or Cutting for straight-to-cutting lines. It does not wait for the shortfall to close or for dispatch, because the fabric is already used by then. Cases:
- An order part counts once its Transfer is done.
- A shortfall that goes back through Transfer or Cutting counts its pieces again when it passes there (extra fabric).
- A shortfall that only goes to Stitching or Finishing adds nothing.
- A piece still waiting in a shortfall is not counted again until it is re-transferred.
- A partial dispatch changes nothing.

Asked the owner to confirm this rule.

## Outcome

- ✅ Impact: rule proposed for the cases asked
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: confirm the rule, then build
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
