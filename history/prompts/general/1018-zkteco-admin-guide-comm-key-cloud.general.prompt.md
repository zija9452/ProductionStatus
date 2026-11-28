---
id: 1018
title: ZKTeco admin guide comm key cloud
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "guide", "security", "adms"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/ADMIN-GUIDE-comm-key.md
 - doc: https://claude.ai/artifact/3mFaXc3qWD2ZVwDg2owjFZ
tests:
 - none
---

## Prompt

is ko choro , tm step by step guide bnao , k mahrukh comm set kr sken , or mahrukh ki jga admin name use krna , or cloud pr ja skta he ya nhi ?

## Response snapshot

Wrote a step-by-step guide for the machine's Admin (named "Admin", not by name) in Roman Urdu. Part 1: set the Comm Key (M/OK, COMM., PC Connection, Comm Key). Part 2: put the same number in the other PC's ZKTeco software. Part 3: check COMM. for Cloud Server Setting / ADMS and photograph it and the Ethernet screen, changing nothing. Also a fix table and the advice to add a second admin. Saved as ZKPortal/ADMIN-GUIDE-comm-key.md and as a private doc. Cloud: the machine has the push setting keys (off) but no internet route (gateway/DNS 0.0.0.0) and likely HTTP only; the menu photo settles it.

## Outcome

- ✅ Impact: admin can lock the device and check the cloud option
- 🧪 Tests: none
- 📁 Files: guide md + doc
- 🔁 Next prompts: photos of COMM. and Ethernet screens; update COMM_KEY in zk_portal.py
- 🧠 Reflection: the doc must be shared before the admin can open it
