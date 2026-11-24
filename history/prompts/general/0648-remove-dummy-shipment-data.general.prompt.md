---
id: 0648
title: Remove dummy shipment data
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "test-data", "cleanup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - PROGRESS.md
 - history/prompts/general/0648-remove-dummy-shipment-data.general.prompt.md
tests:
 - count after delete: shipments 0, shipment_item 0, DUMMY- orders 0
---

## Prompt

ok , remove test dummy data ,

## Response snapshot

Deleted the 4 test pictures of SH-10130 from Cloudinary, then in one transaction the 5 shipments with DUMMY tracking numbers (their items cascade) and the 8 DUMMY-xx orders. Verified 0 left. The DUMMY customers already existed before this session and were left alone. The shipment code sequence is not reset, so the next shipment is SH-10135. One-off script, deleted afterwards. Updated PROGRESS.md.

## Outcome

- ✅ Impact: test shipment data gone from DB and storage
- 🧪 Tests: counts verified
- 📁 Files: PROGRESS.md
- 🔁 Next prompts: deploy, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
