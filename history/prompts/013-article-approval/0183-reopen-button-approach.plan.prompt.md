---
id: 0183
title: Reopen button approach
stage: plan
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["change-request","reopen","plan"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

ek kam kro k ek button do , ek ki ja , mtlb changes or approval req ko , k customer kch note na likhe to hm puch kr request open kr len , phr agr open ho jaye to approved wali hat jate , jo customer ne di changes wo agy forward kr sken hm ya customer ko hi msg chla ajye k req open ho gyi he approved kr skty hen ya pehle wali changes ko dubraa ek or rev pr chlwa de admin ,ya do button hi thk hen ?? kia hona chhaiye he ?? y

## Response snapshot

Recommended adding "🔓 Reopen for customer". It works with or without a customer request (e.g. after a phone call). The approval comes off and the article goes back to the customer, who chooses again (approve any Rev, or changes). The customer gets the message "Article 2 is open again…". The order keeps the old approved pictures until the new approval. Keep ✓ Accept (approve that Rev / send the changes to the Incharge) and Decline. Asked the owner to confirm.

## Outcome

- ✅ Impact: approach proposed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner confirms → build Reopen
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
