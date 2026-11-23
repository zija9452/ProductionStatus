---
id: 0599
title: Merge at designer, then parked
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "merge", "parked"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/confirmations.ts
 - src/components/work/ConfirmationList.tsx
tests:
 - unit 639; live dev-DB pieces 8/8 (merge at designer, open-with-tag), whole 14/14; typecheck; lint
---

## Prompt

dekho req jo he wo closed kr di incharge ne , designer ko kese pta chle gaa? us k pas se to open bhi zero ho gyi na ,    oh isi liye pta chl jaye ga use , ? or is k ilawa abhi req designer k pas hi thi or confirmation wali bhi closed ho gyi to merge ho gyi na idhr hi, to merge q nhi ki he ?? confirmation ka hat jaye ga na ? ya nhi ?

or agr designer pas nhi he to ib me akr tag lg jaye ga na confirmed ka , ? ya nhi ?

closed ho kr ib me ajaye gi na ,

ek kam kro ise pending me rkh do , kl kren ge

## Response snapshot

- The designer learns of the answer through the bell, the Open count dropping, and the green card in the order chat.
- New rule: answered while the order is still with the designer, the C entry merges back into the order at once (mergeIfWithDesigner, row locked). Otherwise it stays a C entry.
- That entry now stays Open for the designer, tagged "✓ Confirmed · make the file", and for the Incharge, tagged "approve the file". It counts in the sidebar until it goes to Printing (entryWork).
- Merged OR-1001-1-C1 by hand (it was answered while the order was with Hifza).
- Owner parked the last question for tomorrow: should a confirmed C entry also show in the designer's Inbox (My tasks)? Saved to memory.

## Outcome

- ✅ Impact: merge at the designer; leftover pieces work stays visible
- 🧪 Tests: unit, live DB, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: 2026-11-20: the Inbox question, the owner's browser check, commit
- 🧠 Reflection: none
