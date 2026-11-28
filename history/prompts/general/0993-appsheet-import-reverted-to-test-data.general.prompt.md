---
id: 0993
title: AppSheet import reverted to test data
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["test-data", "appsheet", "shipment-plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dummy-plan.mts (re-run)
tests:
 - DB counts checked
---

## Prompt

C:\Users\Administrator\Downloads\www.appsheet.com1.har ,C:\Users\Administrator\Downloads\www.appsheet.com.har

(mid-turn) hn thk he , or mere software me data dal do mere software k according

(mid-turn) ye orders data exact nhi dalna tha , sort out kro , testing k liye data chhaiye tha bs mjhe ,jldi

## Response snapshot

The HAR held AppSheet "Master Data" (10,333 orders, 193 pending). I imported the pending ones (156 orders, 11 customers), then the user said the exact data was not wanted, only test data. Removed all of it (orders, customers, logins), deleted the import script and the extracted data in the scratchpad, and restored the 120 DUMMY Plan test orders (10 customers × 12, all sections). No catalog weights were added (that insert failed before writing). Advised deleting both HAR files (they hold the login session).

## Outcome

- ✅ Impact: Back to test data only; no real AppSheet orders in DB
- 🧪 Tests: counts: 0 AppSheet orders/users, 120 DUMMY Plan orders
- 📁 Files: import script removed
- 🔁 Next prompts: browser test of Shipment plan
- 🧠 Reflection: should have confirmed "real vs look-alike data" before importing

## Evaluation notes (flywheel)

- Failure modes observed: misread "data dal do" as importing the real orders
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
