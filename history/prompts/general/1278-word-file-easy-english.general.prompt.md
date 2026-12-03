---
id: 1278
title: Word file in easy English
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "mb20", "docx", "management"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/MB20-Firmware-Upgrade-Request.docx
tests:
 - none
---

## Prompt

pehle mjhe to dikha do

easy enlish me doc bnani thi file

## Response snapshot

Opened the file in Word for the user. Then rewrote the whole document in easy English (same content and layout: title, date, reason, machine details table, dealer request, 3 conditions, fallback, name/signature line) and opened it again. Advised closing any old Word window that still shows the Roman Urdu version.

## Outcome

- ✅ Impact: printable easy-English request for the manager
- 🧪 Tests: none
- 📁 Files: ZKPortal/MB20-Firmware-Upgrade-Request.docx
- 🔁 Next prompts: print and hand to manager
- 🧠 Reflection: ask the document language before writing when the chat language and the reader differ
