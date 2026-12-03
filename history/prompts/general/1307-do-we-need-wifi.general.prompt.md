---
id: 1307
title: Do we need WiFi
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "network", "purchase"]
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

wifi ki need hogi hmy ?

## Response snapshot

No. New machine replaces MB20 at the same spot, where a LAN cable already exists (MB20 on 192.168.1.81 by cable). Cable is more stable for real-time push and port 4370. Wi-Fi only needed if the machine moves to a place with no cable.

## Outcome

- ✅ Impact: no Wi-Fi version needed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: assumes MB20 is cabled (Ethernet settings in guide)
