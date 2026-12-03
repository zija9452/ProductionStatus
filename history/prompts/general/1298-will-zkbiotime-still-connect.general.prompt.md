---
id: 1298
title: Will ZKBioTime still connect
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "zkbiotime", "relay", "testing"]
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

yr sirf yhi features nhi hoty , apna server add kr lun gi to connect hi nhi hoga na un ka software.

## Response snapshot

With a push (ADMS) machine, ZKBioTime never connects to the machine itself; the machine sends requests and ZKBioTime answers. All features (online status, punches, add/delete user, faces, settings, reboot) travel through those same requests, identified by the machine's serial number. Relay forwards all of them unchanged, so ZKBioTime still sees the machine online and all features work. Shows offline only when PC is off (same as today). Not yet proven on our setup: plan = dealer installs normally first and checks everything; then switch server address to ours and repeat the checks; rollback = put the old address back (1 minute). Possible small difference: ZKBioTime may show our server's IP instead of the machine's.

## Outcome

- ✅ Impact: explained why ZKBioTime stays connected; safe test plan
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: test after install
- 🧠 Reflection: claim based on protocol + open-source relays; verify on device
