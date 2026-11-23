---
id: 0566
title: Wipe test orders and mockups
stage: misc
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data", "cleanup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (database + storage only)
tests:
 - count check after delete
---

## Prompt

or ye sb test data delete kr do order mockup ka

(then, after the dry-run list) hn

## Response snapshot

Dry run listed MR-1001, MR-1002 and OR-1001-1..4, OR-1002-1..2, OR-1003-1..2 (all ss sports), plus 5 shortfalls, 1 shipment, 13 messages and 224 history rows. On yes: deleted 47 Cloudinary files, the shipment and all requests (cascade), and E:\JNS Portal\Filing Incharge (4 files). Counters restarted: MR-1001, OR-1001, shortfall 1. Kept customers (2) and customer docs (18). \\srv-1\F was not reachable from this PC; the Test print folders in E:\ root were left alone.

## Outcome

- ✅ Impact: no test orders or mockups left; numbers start fresh
- 🧪 Tests: counts after delete: request 0, file 0, shortfall 0, shipment 0, history 0
- 📁 Files: none
- 🔁 Next prompts: order confirmation decisions
- 🧠 Reflection: none
