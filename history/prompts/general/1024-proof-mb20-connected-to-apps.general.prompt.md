---
id: 1024
title: Proof MB20 connected to apps
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "research"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

tm internet pr ye dekho k kisi ne isi machine aese punches connect kiye hen app s e, or kese , pakkke saboot

## Response snapshot

Searched and verified pages. Strongest proof: this session itself read the MB20 over TCP 4370 with pyzk (131 users, 36,943 punches). Online: the Odoo/Viindoo "to_attendance_device" module lists "ZKTeco MB20" under "Fully tested with the following devices" (TCP/UDP plus optional iCloud push) and notes "Compatibility depends on firmware - protocol - distribution region". ClockIt lists MB20 as "ADMS Ready" (a vendor claim). No public case was found of a plain MB20 pushing to a cloud app with exact steps; MB20-VL push is documented. Conclusion: direct read is proven, push depends on the firmware, and the device menu settles it.

## Outcome

- ✅ Impact: owner has sourced evidence and its limits
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: menu photo
- 🧠 Reflection: vendor listings are claims, not independent proof
