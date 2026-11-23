---
id: 0576
title: Order confirmation spec
stage: spec
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: /sp.specify
labels: ["order-confirmation", "spec"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/016-order-confirmation/spec.md
 - specs/016-order-confirmation/checklists/requirements.md
tests:
 - none
---

## Prompt

flow btao kisi ex k sath

ok bnao, or code consistency rhe , prev dekh lena , or edge cases discuss kr len ahallucinate na krna

## Response snapshot

Read the existing shortfall schema and rules (pieces with rowNo, -S<n> codes, merge at the same stage, designing path incharge → designer → approve → printing), the chats (pair channels), partial dispatch (open shortfall pieces not ready), and order-flow (client_q pauses the deadline). Wrote spec 016 (015 was taken by revision-cleanup):
- US1: whole part held.
- US2: pieces entry -C<n> that merges or ships partially.
- US3: step-by-step chain both ways.
- US4: chat cards and chips.
- 15 FRs and the edge cases with proposed defaults.
Did not create a branch, to keep the uncommitted 014 work in place.

## Outcome

- ✅ Impact: spec ready; edge-case defaults to confirm
- 🧪 Tests: none
- 📁 Files: spec + checklist
- 🔁 Next prompts: owner confirms edge cases → /sp.plan
- 🧠 Reflection: none
