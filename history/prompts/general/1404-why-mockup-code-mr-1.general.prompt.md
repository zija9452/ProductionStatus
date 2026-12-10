---
id: 1404
title: Why mockup code shows MR-1
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["numbering", "sequence", "mockups"]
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

MR-1 ye q hua? hm ne to 10001 rkha th a?

## Response snapshot

10001 was set only for Shipment IDs (SH-10001, migration 0081). Mockups used to start at MR-1001. In the 2026-12-08 wipe (PHR 1402) the owner chose "Haan, 1 se shuru", so the mockup/order sequences were restarted at 1 → MR-1, OR-1. Offered to restart them at 1001 (or 10001) if no new mockups matter.

## Outcome

- ✅ Impact: explained cause; no change made
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner picks start number for MR/OR
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
