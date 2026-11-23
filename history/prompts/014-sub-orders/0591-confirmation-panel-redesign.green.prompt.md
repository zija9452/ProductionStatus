---
id: 0591
title: Confirmation panel redesign
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "ui", "progress"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/confirmations.ts
 - src/lib/domain/confirmation.ts
 - src/components/work/ConfirmationList.tsx
 - src/components/work/ConfirmationCard.tsx
tests:
 - unit 639; live dev-DB pieces 7/7, whole 13/13 (run one at a time); typecheck; lint
---

## Prompt

(pasted side panel text: OR-1001-1-C1 · 3 pieces · #4 · S · _ · 1 … ❓ QUESTION · Hifza … ↑ SENT ON · Hunain … ✓ Answer ↪ Ask customer)
 , is ki ui thk honi chahiye he , yhn se confirmation bnti he to response bhi yhi milna chahiye he na ? nhi ?? is ki ui thk kro k samjh me aye , ye samjh nhi a rhi he, cutomer ne response kia he admion ko yhn show nhi ho rha he isi trha admin response kre to incharge ko nhi hoga

koi professional nhi h k one time dekhne se samjh a jaye , ab bhaee mjhe ek bt btao jb designer ne incharge ko msg kia he to incharge ne agy forwad kia ye details q a rhi he ??

hn

## Response snapshot

Rebuilt the Confirmations side panel as a ticket view:
- A status pill, the customer, and Open order.
- A progress line Designer → Filing Incharge → Admin → Customer: who and when, ✓ for passed, ● for now. Hand-overs live here, not as cards.
- One line saying what to do now.
- The question with its pictures.
- The pieces as the order sheet's own columns ("_" shown as "–").
- "Replies" lists only what says something: the customer's replies (Admin's view of the customer chat while Admin held it), the answer, and hand-overs only when they carry a note.
- Then the buttons. Ask customer now adds the pieces in words.
- Chat card piece labels lose the "_" marks (cleanPiece).

## Outcome

- ✅ Impact: one look shows where it is, what was asked, and the replies
- 🧪 Tests: unit, live DB, typecheck, lint (not seen in the browser yet)
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: show hand-overs as progress, not as messages
