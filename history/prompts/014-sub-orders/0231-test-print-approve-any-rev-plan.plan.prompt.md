---
id: 0231
title: Test print approve any rev plan
stage: plan
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","revisions","plan"]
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

test prin k rev me bhi yhi hota he k revision se koi sa bhi approved kr sken , jese k mockup me tha , or after approval bhi changes ka keh sken , jese mockup me tha ,

## Response snapshot

Not built yet; plan only, with edge cases.

1. Approve any earlier TP Rev, as on a mockup:
   - Each Earlier revision gets "✓ Approve Rev n".
   - On approval, the work in progress (a new sample) stops.
   - The Incharge is told "make all sizes from the Rev n file".
2. Changes after approval:
   - Allowed only until the full order goes to production. The customer's request goes to Admin to accept or decline, like a mockup's change request.
   - Once production has started, no button; the chat says "talk to J&S".

## Outcome

- ✅ Impact: plan given; waiting for the owner's choice.
- 🧪 Tests: none.
- 📁 Files: none.
- 🔁 Next prompts: owner decides the cut-off for changes after approval.
- 🧠 Reflection: unlike a mockup, an approved test print turns into production cost, so after-approval changes need a cut-off.
