---
id: 1176
title: Where to check FedEx shipping account
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1176-where-to-check-fedex-shipping-account.general.prompt.md
tests:
 - none
---

## Prompt

me login app se kahn dekh skti hun k shipping acc bna hua he ya nhi , ye to developer portal he na

## Response snapshot

Confirmed developer.fedex.com is the developer portal; the account is checked on the normal fedex.com site with the same login. Steps: fedex.com → sign in → name/profile menu → My Profile → Account Management (lists linked account numbers, with an option to add one). Second check: Shipping → Create a Shipment; the billing/"Bill transportation to" field shows the account number if one is linked. Same login works on both sites. Empty list = no account linked online, not necessarily no account; then check invoice/airway bill or call FedEx Pakistan. Noted menu names may differ slightly by country/version.

## Outcome

- ✅ Impact: User knows where to check for a linked shipping account outside the developer portal.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: report what the profile page shows
- 🧠 Reflection: Exact menu labels unverified; hedged and asked for a screenshot if different.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
