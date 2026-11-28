---
id: 1023
title: Can we upgrade firmware ourselves
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "firmware", "research"]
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

hm khud upgrade nhi kr skte firmware ?? dekho ??

## Response snapshot

Yes, the upgrade itself is simple: an emfw.cfg file on a USB drive, then the Admin menu's System, Upgrade (Upgrade Firmware). But the file has to come from ZKTeco support or the dealer, matching MB20, ZLM60_TFT and the right edition. It is not publicly downloadable, and "free download" sites are risky: there is a known advisory on crafted emfw.cfg files. A wrong file can brick the machine or wipe users and punches, so take a backup first. No source confirms that an ADMS firmware exists for MB20. Plan: ask the dealer with the serial, MAC and firmware; if they send the file, back up the users, fingerprints and logs (Claude can do this read-only), then upgrade over USB.

## Outcome

- ✅ Impact: owner knows self-upgrade is possible only with the official file
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer contact; backup script
- 🧠 Reflection: warn against pirated firmware
