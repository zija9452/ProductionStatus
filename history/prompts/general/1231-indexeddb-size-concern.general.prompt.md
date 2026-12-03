---
id: 1231
title: IndexedDB size concern
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "indexeddb", "performance", "budget"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - OFFLINE_SYNC_PLAN.md
tests:
 - none
---

## Prompt

ok done , but heavy to nhi hoga na index db ?

## Response snapshot

Not heavy, as long as only text is stored (no pictures/files). Estimate: ~1–3 KB per row. A stage account is under 1 MB, and Admin is about 1–3 MB (≈750–1000 rows). The browser allows GBs on a 32 GB tablet. Background refresh fetches only changes. Set a budget of ≤ 5 MB per account and < 200 ms to open a screen from the local copy, to be measured on the SM-T510. Recorded the work-page table confirmation and the budget in OFFLINE_SYNC_PLAN.md. Gave a grammar fix.

## Outcome

- ✅ Impact: Size concern answered; budget added to the plan.
- 🧪 Tests: none
- 📁 Files: OFFLINE_SYNC_PLAN.md
- 🔁 Next prompts: /sp.specify for offline sync.
- 🧠 Reflection: Pictures are the only heavy thing; keep them out.

## Evaluation notes (flywheel)
