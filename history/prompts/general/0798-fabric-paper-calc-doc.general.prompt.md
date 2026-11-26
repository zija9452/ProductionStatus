---
id: 0798
title: Fabric and paper calculation doc
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "docs", "to-confirm"]
links:
  spec: specs/017-customer-catalog/fabric-paper-calculation.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/017-customer-catalog/fabric-paper-calculation.md
 - PROGRESS.md
tests:
 - none
---

## Prompt

acha hm ne gap 2 panel k beech 0.5 rkha he paper me , jb k fabric me is trha 0.5 add kia he to mtlb same hi aye ga na ?? short me
is ko .md me dal do , k current kia he kese ho rha he , qk is me kch issue aye ge , to wo confirm krne hen , jese k jo paper he wo hi to fabric pr pste kren ge , to same ana chhaiye he dono ka , lekin kia krte hen or kese , ye bahi conform nhi he

## Response snapshot

Wrote specs/017-customer-catalog/fabric-paper-calculation.md covering:
- the current fabric formula (area + margin → kg) with an example;
- the current paper method (layout, gap, edges, 6 orders → metres), the Estimate / Consumed rules, and the sq ft conversion, with examples;
- a table of why the two differ: edges, roll width, leftover space;
- 9 questions to confirm, such as one layout for both, the fabric roll width, kg from length, the gap and edges, turning, bleed, tape and neck, several orders per roll, and paper GSM.

Linked from PROGRESS pending item 10.

## Outcome

- ✅ Impact: current method and open questions documented.
- 🧪 Tests: none
- 📁 Files: see list
- 🔁 Next prompts: owner confirms with Printing / Cutting.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
