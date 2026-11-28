---
id: 1020
title: Guide easy English, why cloud
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "guide", "adms"]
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

in easy english me kro ise , or cloud ka q chahiye he ye bhi mention kr do , ta k wo log confused na hon k q chahiye he

(mid-turn) or kia hm aese hi nhi dekh skty k is modal me he ye option ya nhi ?? kia ye mention nhi he kahi ?

## Response snapshot

Rewrote the guide (doc + md) in easy English and added a "Why we are doing this" section that explains the password (stops anyone on the network from wiping logs, changing the clock or staff) and the cloud check (attendance reaching the online app by itself with no office PC on; the check only takes photos). On the model: web search shows the newer MB20-VL has Cloud Server (ADMS) in COMM. Our unit is the older MB20 (ZLM60_TFT, fw 6.60) and nothing public confirms it. Its IclockSvrFun=0 suggests the push version is not enabled. The quickest certain checks are the sticker or box (an "ADMS" label) and the COMM. menu.

## Outcome

- ✅ Impact: guide ready for the Admin in English
- 🧪 Tests: none
- 📁 Files: guide md + doc
- 🔁 Next prompts: sticker / menu photo
- 🧠 Reflection: only the device can settle it
