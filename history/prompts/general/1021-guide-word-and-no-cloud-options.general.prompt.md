---
id: 1021
title: Guide in Word and no-cloud options
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "guide", "docx", "adms", "research"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/Admin-Guide-Attendance-Machine.docx
tests:
 - docx XML parsed OK (no Word/LibreOffice here to render)
---

## Prompt

ok ise word doc me de do mjhe , or agr ye cloud wali na hui to hm phr kia kr skty hen web search kro , koi to solution hoga

## Response snapshot

Built the easy-English admin guide as ZKPortal/Admin-Guide-Attendance-Machine.docx (docx-js). The XML checks out; it could not be rendered here, since there is no Word or LibreOffice. Searched the web for what to do if the machine has no cloud option:
1. Ask ZKTeco or the distributor for ADMS (push) firmware for this MB20, giving the serial, MAC and firmware. One reseller lists MB20 as "ADMS Ready"; no official upgrade guide was found.
2. A small always-on box (Raspberry Pi or an old Android phone) by the router that reads with pyzk and sends over HTTPS. It is not a PC and draws a few watts.
3. Buy an ADMS machine (e.g. MB20-VL) that pushes directly.
Advised against opening port 4370 to the internet. Recommended order: firmware ask, then a Pi, then a new machine.

## Outcome

- ✅ Impact: Word guide delivered; fallback paths laid out
- 🧪 Tests: XML parse
- 📁 Files: docx
- 🔁 Next prompts: menu photo; distributor reply
- 🧠 Reflection: the "no PC" rule makes a tiny always-on box the realistic fallback
