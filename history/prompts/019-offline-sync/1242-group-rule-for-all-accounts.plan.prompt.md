---
id: 1242
title: Group rule for all accounts
stage: plan
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "transaction", "confirmation", "decision"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/spec.md
tests:
 - none
---

## Prompt

isi trha sb me ho , jis trha designer pas se confirmation or order agy brhta he , or kahn kahn aesa hota he

## Response snapshot

Made "one order and the things hanging on it = one all-or-nothing group" a general rule for all accounts and later phases (FR-015a). Listed where linked actions occur, checked in code: designer confirmation + submit (whole-order confirmation blocks submit, workflow.ts:903/965 CF_MSG.locked; a pieces confirmation holds pieces); incharge assign + send; checker check + send; admin approve/reopen + forward; shipment = one shipment of many orders; production shortfall + Complete. Gave a grammar fix.

## Outcome

- ✅ Impact: Group rule generalized in spec.
- 🧪 Tests: none
- 📁 Files: spec.md
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: A general rule now avoids a redesign in each later phase.

## Evaluation notes (flywheel)
