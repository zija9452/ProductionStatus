---
id: 1287
title: One machine two places search
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "relay", "research"]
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

nhi na , ek hi dono jga nhi ja skta , internet search kor

## Response snapshot

Web search confirmed user: device has one ADMS/Cloud Server address; no source shows native dual push. Common workaround (open-source projects): point device to one receiver that forwards to ZKBioTime (relay) - matches plan B. Other route: push to one + SDK pull on port 4370 from the other; works per community, but 4370 only reachable on office LAN and one SDK client at a time, so not suitable for our cloud server. Recommendation: machine -> our server -> forward to ZKBioTime. Check device Comm > Cloud Server menu for a second field just in case.

## Outcome

- ✅ Impact: one-address limit confirmed; relay is standard workaround
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: build relay after machine arrives
- 🧠 Reflection: community sources, not official ZKTeco docs
