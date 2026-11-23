---
id: 0592
title: Confirmation two-person talks
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "privacy", "ui"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/confirmations.ts
 - src/components/work/ConfirmationList.tsx
 - src/components/work/ConfirmationCard.tsx
 - specs/016-order-confirmation/spec.md
tests:
 - unit 639; live dev-DB whole 13/13 (Admin sees nothing before it is asked; only its pair), pieces 7/7; typecheck; lint
---

## Prompt

mjhe status nhi chahiye he , designer ne incharge se pucha he , or incharge hi reply kre ga designer ko bs , or ye status na nazar aye , isi trha incharge ne sawal pucha he admin se to use admin hi jawab de ga , ab chahe wo forward kre ya type kre , samjh ayi ??? kisi or k sawal jawab kisi or ko nazar na ayen , 2 chat convo ki rha rkho , group chat na bnao

not actually like a chat , its actually a talk , note mtlb direct ise chat na kaho , confirmation keh do

## Response snapshot

- Each person sees only their own two-person talks: Designer ↔ Incharge, Incharge ↔ Admin, Admin ↔ customer.
- Admin's list and detail show only confirmations asked of Admin, with the question as it was put to Admin.
- Removed the status pill, the progress line and the "With" column.
- The panel shows the pieces, then one "Confirmation · <name>" block per pair (mine on the right), each with its own buttons:
  - Incharge: ✓ Answer Hifza / → Reply to Hifza (prefilled with Admin's answer) and ↑ Ask Admin (prefilled with the designer's question);
  - Admin: ✓ Answer and ↪ Ask customer.
- A hand-over with no text uses the question or the answer, so the other side always reads something.
- Chat cards: no "Waiting" line and no other pair's text; buttons only in the chat they belong to.

## Outcome

- ✅ Impact: no group view; each pair talks only to its pair
- 🧪 Tests: unit, live DB, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
