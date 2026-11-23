---
id: "0086"
title: "Mockup patterns company list"
stage: general
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["mockup-pattern", "catalog", "cloudinary", "explainer"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - history/prompts/general/0086-mockup-patterns-company-list.general.prompt.md
tests:
  - none
---

## Prompt

explore my whole project , and mjhe btao , k company k specs hoty hen na mockup pattern k , to hr customer k alg hoty hen wo company pr overwrite ho jaty hon ge ?? , or mjhe product ki feild nhi rkhni , blke is trha hoty hen Mockup me , Round Neck Jersey, V-Neck Jersey , Hoodie , Pants , Shorts , Full Button Jersey, Racer Back , TankTop , Basketball Jersey , Polo , Nicker , Ice HOckey Jersey, Americal Football Jersey, Hooded Jersey, Track Jacket, ye company k patterns hen mockup k , , ye addkrne he , ye kese hon ge , or existing ko delete krna he , ye cloud pr jayen ge , ta k customer ko show ho skne

## Response snapshot

Explained: customer mockup patterns are separate customer_doc rows (customer_id set) and separate cloud folders
(customers/<slug>/docs/...), company ones have customer_id null (company/docs/...); pickDoc prefers the customer's
own only for that customer, so nothing overwrites the company. Proposed making the 15 names the products themselves
(flat list, no sports/neck styles in the customer view), one company mockup pattern each on Cloudinary, and replacing
the old dummy catalog (hide vs hard delete depends on old requests/price rows). Asked the owner for decisions before
building.

## Outcome

- Impact: no code changed; decisions pending.
- Tests: none
- Files: PHR only
- Next prompts: owner answers (pictures, delete vs hide, sports), then spec update + seed/replace script.
- Reflection: price_row.category_id has no ON DELETE, so hard delete needs price rows cleared first.
