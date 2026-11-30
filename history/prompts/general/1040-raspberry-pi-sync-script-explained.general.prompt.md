---
id: 1040
title: Raspberry Pi sync script explained
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "raspberry-pi", "sync"]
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

in rasberry method we have to run a script or whats ?

## Response snapshot

Yes: one small Python script (pyzk, the same library ZKPortal/zk_portal.py uses) runs on the Pi as a systemd service, so it starts on power-on and restarts on crash. Every ~30 s it reads the MB20 on the LAN (192.168.1.81:4370, comm key), picks punches newer than the last sent, and POSTs them over HTTPS to an app endpoint with a secret token from .env. The app saves raw punches, ignores duplicates (same employee + time), and getUser applies the odd/even rule. After a power or internet cut it catches up, because the machine keeps its logs. Setup is a one-time job: flash the SD card, connect to the office network, copy the script, set the env values, enable the service. App side to build: an ingest endpoint, a punches table, an attendance ID on each staff user, and the check in getUser. Offered to write both parts.

## Outcome

- ✅ Impact: explained the Pi approach; no code changed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: confirm the Pi route → spec the ingest endpoint and the sync script
- 🧠 Reflection: none
