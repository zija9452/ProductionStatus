---
id: 0050
title: Chat tabs one button
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["conversation","channels","action-box","ux"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/requests/chat.tsx
 - src/components/work/ChatMoves.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/StaffConversation.tsx
 - src/components/work/ChatPanel.tsx
 - src/components/work/WorkList.tsx
 - tests/e2e/mockup-workflow.spec.ts
 - tests/e2e/filing-workflow.spec.ts
 - PROGRESS.md
tests:
 - tsc, eslint clean; vitest 222 passed; e2e updated, run was declined by the user
---

## Prompt

ok
(mid-turn) first time assign kr sken , jb already us k pas ho ye req to sent ka option ho , jese koi text koi msg
(mid-turn) msg khali sent na ho na , ye best practice and ui friendly nhi lag rha he
(interrupt) ya aesa kr lete hen k admin jb incharge ko deta he koi req to hr req nhi check krta he admin na requirements prhta he , to wo jb designer ko assign kre to admin ka msg hi forward ho jaye designer pas..
(mid-turn) is trah khali nhi jaye ga first time me , or kbhi khali msg sent na ho , or mtlb ek button ya kch ho k forward admin instryuction phr jaye wo , mtlb admin click kre to hi
(interrupt) assign ka button hta do , send hi thk he na , ya phr kia hona chahiye he ? mene kaha tha k first time ye order aya he or designer k pas nhi he , to tm assign button dena , jb already kisi designer pas he to send button dena , tm en dono de diye hen . isi trha admin pr bhi hoga

## Response snapshot

Built a tabbed Chats panel (one tab per person) with moves inside the tab of the person the work goes to; leftover non-chat moves stay in the action box. Admin reads the Incharge ↔ designer chat only. Every move needs a message (no empty sends). "↪ Forward Admin's instructions" fills the Incharge's designer box with Admin's forward note. One button per tab: the move while the work goes to that person (Assign / Send to Incharge / Approve / Back), else plain Send; Ctrl+Enter triggers that button. Customer tab keeps Send next to "Send mockup to customer".

## Outcome

- Impact: workflow moves happen from the chat with the receiving person
- Tests: unit pass; e2e not run (declined)
- Files: listed above
- Next prompts: user check in browser, e2e, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: two buttons shown at once against the stated rule; fixed
- Graders run and results (PASS/FAIL): PASS (unit)
- Prompt variant (if applicable): n/a
- Next experiment: n/a
