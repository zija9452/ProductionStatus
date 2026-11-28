---
id: 1028
title: Add Telnet section to admin guide
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "guide", "security", "docx"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/Admin-Guide-Attendance-Machine.docx
 - ZKPortal/ADMIN-GUIDE-comm-key.md
 - doc: https://claude.ai/artifact/3mFaXc3qWD2ZVwDg2owjFZ
tests:
 - docx XML parsed OK, new section text present
---

## Prompt

ye bhi add kr do us word doc me jo admin ko jana he , or ye bhi k agr telnet on ho to comm key or pass bhi pta lg skty hen

## Response snapshot

Added an "Important: the Comm Key alone is not enough" section to the Word guide (and to the md and online doc), in easy English. It says Telnet (23) is on and does not ask for the Comm Key, so a skilled person on the network could learn the Comm Key and the Admin password. Fixes: (1) a separate network or VLAN so only the attendance PC can reach the machine, off the shared and guest Wi-Fi; (2) dealer firmware with Telnet off and ADMS, with serial and firmware given; (3) open the menu by finger; (4) do not log in to Telnet.

## Outcome

- ✅ Impact: admin and IT see the real risk and the fix
- 🧪 Tests: XML parse
- 📁 Files: docx, md, doc
- 🔁 Next prompts: hand guide to admin/IT
- 🧠 Reflection: none
