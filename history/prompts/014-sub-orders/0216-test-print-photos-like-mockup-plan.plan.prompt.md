---
id: 0216
title: Test print photos like mockup plan
stage: plan
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","customer","plan"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

usi tra aye jese mockup k ati thi pics , qk ye ab jaen gi customer k pas , or wohi mockup wala part hoga

## Response snapshot

Plan only. Test print photos become a "TP Rev" of the part's article, like mockup revision pictures:
- The Incharge uploads them in the mockup-style upload: tiles, "Make main", the TP Rev tag.
- Admin sees the card with the pictures and sends it to the customer with one button.
- The customer sees an article card with the main picture, the TP Rev chip and "✓ Approve" / "Request changes", like mockup articles.
- The card's history shows TP Rev 1, TP Rev 2…

Asked the owner to confirm before building.

## Outcome

- ✅ Impact: plan given; waiting for the go-ahead.
- 🧪 Tests: none.
- 📁 Files: none.
- 🔁 Next prompts: owner ok → build (file scope tp_photo with a rev, customer card).
- 🧠 Reflection: today the photos travel as chat messages; this makes them a first-class revision.
