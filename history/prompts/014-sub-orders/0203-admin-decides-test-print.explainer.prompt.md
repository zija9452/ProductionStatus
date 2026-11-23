---
id: 0203
title: Admin decides test print
stage: explainer
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["orders","test-print"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

ok  , lekin kch k test print nhi jaty to ? qk ye to admin ne decide krna he na , hr new hi tets print me nhi jaye ga ;/

## Response snapshot

The choice is already built and stays as it is:
- The Assign pop-up asks "Print": Test print first (default) or Full order.
- Admin decides; add-ons are always a full order.
- The Incharge and designers see that choice in the panel's "Print" row.

Asked whether to build the rest (sample goes to Cutting, TP revs, status, tag, bell).

## Outcome

- ✅ Impact: no change needed; confirms the earlier build.
- 🧪 Tests: none.
- 📁 Files: none.
- 🔁 Next prompts: owner ok to build the test print changes.
- 🧠 Reflection: the owner's latest rule supersedes the "mandatory" idea.
