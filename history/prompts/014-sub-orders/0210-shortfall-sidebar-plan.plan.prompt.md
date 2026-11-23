---
id: 0210
title: Shortfall sidebar plan
stage: plan
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","production","plan"]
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

shortfall aye to ek new sidebar open ho , or us me mistake ofc printing ya designing ki hogi ,then size select kr sken , ye jitne 9 piece a jaye select kren k kon sa kharab hua he , then us ka front back mtlb kon sa part kharab hua he , or wo ajaye shortfall me , ab agy us excel k us ek piece ko hta kr preview me sb jayen ge , excel data downl;oad ka option hta do printing se , btao kia kro ge ?? or baki req agy bhej sken jis ki ghlti hogi us depart me jaye gi req usi order id se mil kr or jhn bhi merege ho jaye to merge ho ajye ek bn jaye , lekin side bar me ref rhe k hui thi shortfall record rhe

## Response snapshot

Plan only. The current shortfall feature already has: mistake department, size, part, pieces from the sheet, a send-to stage, merge on arrival, and an order record.

New work:
- A side panel instead of a pop-up.
- Departments limited to those up to the current stage.
- A per-piece list with a tick and the bad part for each piece.
- The order's preview greys out (strikes) the pieces in the shortfall.
- No customer's file / Excel download for production.
- Shortfall code tied to the order (OR-1001-1-S1).
- On merge, a record line stays in the panel.

## Outcome

- ✅ Impact: plan given; waiting for the owner's ok and answers.
- 🧪 Tests: none.
- 📁 Files: none.
- 🔁 Next prompts: owner answers on strike vs hide, and on the code format.
- 🧠 Reflection: most of the flow exists already; the changes are mainly UI plus piece-level selection.
