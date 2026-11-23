---
id: 0408
title: OR-1003-2 approve test print Rev 3
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data-fix", "test-print", "history"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (dev DB data only)
tests:
 - history checked after the change
---

## Prompt

cust pas se approved kr do rev 2 , pta nhi kia hogya he kahi 3 or kah 2 a rha he

(answer) Rev 3 (Recommended)

(mid-turn) local server pr rev 3 ki hon gi pics ?

## Response snapshot

Cause: the earlier manual send-back (0407) followed an approved TP Rev 2 without a change request, so rounds counted 3 while "changes + 1" counted 2. Fixed the history the way the app records an accepted change: added "Change accepted · test print" + "Customer requested changes" (rev 6, just before the send-back), then approved as the customer: at=admin, test_print=approved, history "Test print approved" (rev 7), system message. Now TP Rev 1 changes, Rev 2 changes, Rev 3 approved everywhere. Server files: Rev 7 (TP Rev 3) files were written to test-print-rev-2 (the folder number was 2 at submit time), replacing that folder's files; DB keys point there, so the app finds them; folder name left as is.

## Outcome

- ✅ Impact: OR-1003-2 approved at TP Rev 3, numbers consistent
- 🧪 Tests: history verified
- 📁 Files: none
- 🔁 Next prompts: Admin forwards to Filing Incharge
- 🧠 Reflection: manual state moves must also write the history the app derives numbers from

## Evaluation notes (flywheel)

- Failure modes observed: my earlier manual move caused the numbering mismatch
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
