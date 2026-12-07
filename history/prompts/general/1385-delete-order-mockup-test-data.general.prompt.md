---
id: 1385
title: Delete order and mockup test data
stage: general
date: 2026-12-05
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["cleanup", "live-test", "production-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - .data/live-test/cleanup-ss-sports.mts
 - .data/live-test/list-all.mts
 - .data/live-test/fks.mts
 - .data/live-test/backup-ss-sports-2026-12-05.json
 - .data/live-test/LIVE_TEST_PROGRESS.md
tests:
 - dry run (codes listed, no mixed shipments) before delete
 - re-list after delete: 0 requests, 0 shipments
---

## Prompt

order and mockup ka test data delete kr do

## Response snapshot

Listed the live DB: only 12 requests left (4 mockups, 8 orders, all customer 'ss sports', test titles) and 3 shipments. Owner chose "all 12 + 3 shipments, keep customers". Checked foreign keys, ran a dry run, backed up all rows to JSON, deleted in one transaction (3 shipments, 12 requests, children cascade), removed 11/11 Cloudinary files. 30 office-folder ("share") file rows were DB rows only. Live DB now has 0 orders/mockups/shipments; customers 'ss sports' and 'test' remain. Staff devices' offline copies may still show the old rows until their next save.

## Outcome

- ✅ Impact: Live database cleared of test orders, mockups and shipments, with backup
- 🧪 Tests: dry run + re-list confirmed
- 📁 Files: cleanup script, backup JSON, progress note
- 🔁 Next prompts: Delete test customers? Clear devices' offline copies
- 🧠 Reflection: Confirmed scope with the owner before a production delete

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try likely to improve prediction quality): n/a
