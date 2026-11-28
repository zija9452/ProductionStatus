---
id: 1026
title: Telnet open, comm key not enough
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "security", "telnet"]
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

acha imp bt ye k is me telnet port bhi on he , comm key lga bhii di to faida nhi he

## Response snapshot

Agreed in part. The Comm Key protects only the 4370 data door. Telnet (23) is a separate door into the machine's system that bypasses it, so the Comm Key alone is not enough, as SECURITY-REPORT.md already notes. The key is still worth setting, because it stops the free point-and-click tools. Telnet cannot be closed from the MB20 menu; closing it needs ZKTeco or dealer firmware. Until then the real fix is the network: keep the machine on its own network or VLAN (or a small router with a firewall) that only the attendance PC or sync device can reach, and keep it off the shared or guest Wi-Fi. Advised against a DIY telnet login to turn it off. Push or sync only needs outgoing traffic, so isolation does not block the app plan.

## Outcome

- ✅ Impact: corrected the Comm Key expectation; network isolation set as the main defence
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: ask dealer for firmware with telnet off + ADMS; IT for VLAN
- 🧠 Reflection: one dealer request covers both telnet and ADMS
