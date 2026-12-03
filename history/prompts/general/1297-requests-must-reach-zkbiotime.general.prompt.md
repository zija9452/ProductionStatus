---
id: 1297
title: Requests must reach ZKBioTime
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "zkbiotime", "relay", "architecture"]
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

the fixed rules are? The pc won't alway be on and my erver won't keep asking , and req zktbio k software pr hi jayen gi qk agr apni app pr ki to whn se user add and delete nhi kr sken ge access kho den ge , aesa hi he ??

## Response snapshot

Partly right: if machine sends only to our app, ZKBioTime loses add/delete on the machine. But with the relay, every machine request still reaches ZKBioTime (through our app), and ZKBioTime's replies (add/delete user commands) go back to the machine, so nothing is lost. Machine -> ZKBioTime directly fails the rules: no push-out from ZKBioTime, so our app would need to poll. Relay satisfies all three rules. Where ZKBioTime lives: office PC + free secure tunnel (full features while PC on, which is when admin uses it; when PC off we save punches and retry forwarding on the machine's own 30s check-ins, no polling by us) or cloud server (always on, monthly fee). Needs testing with real device.

## Outcome

- ✅ Impact: relay shown to satisfy all user rules
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: choose PC+tunnel vs cloud; build relay after machine arrives
- 🧠 Reflection: replay of old punches to ZKBioTime must be tested
