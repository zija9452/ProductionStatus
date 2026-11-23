---
id: 0271
title: Test print approved goes to Admin
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","order-flow","admin","data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/requests/workflow.ts
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (322 passed), tsc, eslint
---

## Prompt

jb test print approved ho jaye to wo req again ajaye admin k pas inbox me ,

(asked: Admin first, or both? → "Pehle Admin ke paas jaye")

or abhi customer ne test print approved nhi kia us stateme le ao , jo incharge k pas ja chuka he , whi se testing kr len ge

ok

## Response snapshot

Customer's test print approval (c_approve, and approving an earlier TP Rev) now goes to Admin (at admin, to_label Admin, Admin signalled) instead of the Filing Incharge; Admin sends it on with "Assign To..." (forward → Filing Incharge or a designer). Admin's own recordings (phone approval, accepting "approve Rev N instead") still go straight to the Filing Incharge. Unit test updated.
Data (after ok): OR-1001-2 put back to before approval: at client, test_print customer; deleted history row "Customer → Filing Incharge · Test print approved" and the system message "You approved the test print…".

## Outcome

- ✅ Impact: approved TP lands in Admin's Inbox
- 🧪 Tests: 322 passed
- 📁 Files: 3 + data fix
- 🔁 Next prompts: owner tests approval again on OR-1001-2
- 🧠 Reflection: confirmed exact rows before deleting
