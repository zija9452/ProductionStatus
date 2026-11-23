---
id: 0234
title: Sent to customer label explained
stage: explainer
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","wording"]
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

Sent to customer , ye q likha a rha he , kia likha ata tha mockup me ??

## Response snapshot

- The mockup's Earlier revisions uses the same rule (ArticleHistory):
  - "✓ Approved" if that Rev is approved
  - "↩ Changes asked" if changes were asked on it
  - else "Sent to customer"
- A Rev J&S sent that the customer neither approved nor changed (e.g. Rev 2 after they approved Rev 1) shows "Sent to customer" on both.
- Offered: for the customer, say "Sent to you" or "Not chosen" on both mockup and test print.

## Outcome

- ✅ Impact: explained; waiting for the owner's choice of wording.
- 🧪 Tests: none.
- 📁 Files: none.
- 🔁 Next prompts: owner picks the wording.
- 🧠 Reflection: the label was copied from the mockup code, so the two match today.
