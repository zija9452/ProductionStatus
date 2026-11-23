---
id: 0598
title: Confirmation tabs per pair
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "ui", "tabs"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/confirmations.ts
 - src/app/(staff)/app/confirmation-actions.ts
 - src/components/work/ConfirmationList.tsx
tests:
 - unit 639; live dev-DB whole 14/14 (incl. Incharge adding to the Admin question); typecheck; lint
---

## Prompt

replies heading still q he ?? or incharge do ko handle krta he , is ki ui thk bnao , ya to tab de do , chips cols , mtlb hm ne separate rkhna he na ?? y aese hi hota he??

## Response snapshot

Yes, keep them separate; tabs are the best way. Each two-person confirmation now has its own tab:
- the Incharge: "Hifza | Admin";
- Admin: "Filing Incharge | Customer";
- the designer: one, with no tabs.

Each tab shows its OPEN/CLOSED or ANSWERED pill, "who → whom", the question (pictures and pieces), then the lines after it with "＋ Asked again" marking the asker's own, then its own buttons. The "Replies" heading is removed. The tab with your next step opens first and has a dot. The Incharge can "↑ Ask Admin" in the Admin tab, and "＋ Ask again" there while Admin has it (replyConfirmation now takes a channel; only the Incharge, to Admin, while open).

## Outcome

- ✅ Impact: the two conversations the Incharge handles are apart
- 🧪 Tests: unit, live DB, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
