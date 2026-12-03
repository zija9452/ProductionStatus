---
id: 1271
title: MB20 no ADMS option next steps
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "mb20", "attendance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1271-mb20-no-adms-option-next-steps.general.prompt.md
tests:
 - none
---

## Prompt

i checked in mb20 machine , there is no adms option in comm. there s just ethernet and comm.key option , so what should we do ??

## Response snapshot

Explained that firmware 6.60 has no Cloud/ADMS menu, so the machine cannot send punches by itself from the menu. Options, in order: (A) free test: the device's settings already hold IclockSvrFun / ICLOCKSVRURL keys, so try switching push on over port 4370 from an office PC (reversible, may not work); (B) ask a ZKTeco dealer for ADMS/push firmware using the serial number; (C) a small always-on box (e.g. Raspberry Pi) in the office that reads the machine every minute and sends punches to the app; (D) buy an ADMS-capable machine. Warned against opening port 4370 to the internet (comm key 0). Recommended A first, then C. Asked whether this PC is on the office network so a test script can be prepared. Grammar fix given.

## Outcome

- ✅ Impact: decision options for getting punches to the cloud app without an office PC
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: user picks option; possibly write option-A test script
- 🧠 Reflection: README/memory already recorded IclockSvrFun=0, which hints push code exists in firmware
