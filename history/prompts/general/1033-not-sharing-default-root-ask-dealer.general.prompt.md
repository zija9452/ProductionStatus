---
id: 1033
title: Not sharing default root, ask dealer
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

default pass kia tha , me puch lun un se , k ye to nhi wo default puchen ge jese hmara ye default tha

## Response snapshot

Explained the Comm Key default (0) is a documented setting, fine to cite. The Telnet root credential is different: it is a system login, so pasting it would be handing over a key to break into the device, and the user does not need the value to ask the dealer. Gave the exact questions to send instead: is Telnet enabled on this firmware, is its login a shared factory default, can it be disabled, and can we get firmware with it off. The dealer should prove it is safe, not us.

## Outcome

- ✅ Impact: user has a strong dealer question without the credential
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: send dealer question; IT isolation
- 🧠 Reflection: declined to provide a working default root password
