---
id: 1400
title: DB scan global vs customer catalog
stage: explainer
date: 2026-12-08
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "db-scan", "customer-catalog"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (read-only DB queries from scratchpad scripts)
tests:
 - none
---

## Prompt

deeply scan kro db bhi , qk global and customer ka ek hi col he bs is ko id se diff kia he , then short me btao

## Response snapshot

Read-only scan of Neon. 2 customers; only "ss sports" has an own catalog (Baseball › Jersey › Round Neck Jersey, plus an empty "Short" product, 3 fabrics). Global: 2 categories, 3 products, 4 styles, 7 fabrics. All style files (mockups, specs, photos) are saved with customer_id null; ownership comes only from style → article.customer_id. All 42 Width & Height and 60 garment weight rows belong to the ss sports style; global styles have none, and 3 of 4 global styles have no sizes. 8 request items point at the ss sports product, so it cannot be deleted. No per-customer spec overrides exist. Proposed: keep the tables, add customer_style link (active default false), customer specs as customer_doc(customer_id, style_id); asked how to move the ss sports style into global.

## Outcome

- ✅ Impact: DB state known; migration risk identified (8 request items, W&H and weights on the customer style)
- 🧪 Tests: none
- 📁 Files: none changed
- 🔁 Next prompts: owner decides migration of ss sports catalog → spec update → implement
- 🧠 Reflection: small data set makes migration cheap

## Evaluation notes (flywheel)

- Failure modes observed: tsx in scratchpad could not resolve packages; used absolute import and --env-file
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): move the customer style into global by re-parenting its article
