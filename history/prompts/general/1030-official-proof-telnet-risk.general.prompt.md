---
id: 1030
title: Official proof Telnet risk
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "security", "telnet", "research"]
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

lekin tm double batein q kr rhe hen official btao kahi nuksan ka likha he internet me , ya sb isi trha chlty hen , is trha wo mjhe jhoota kahen ge

## Response snapshot

Clarified there is no contradiction: there are two claims. No Comm Key is proven on our machine; Telnet's harm is documented publicly, but not tested by us on this unit. Public and official sources: Kaspersky's ZKTeco terminal research (root/SSH passwords recoverable, PIN-style key 0–999999 default 0); the 2016 FingerTec (ZKTeco-based) advisory stating open Telnet with a hard-coded root password, possibly affecting all ZKTeco TCP/IP devices; Faraday's ZEM510 Telnet default login; CISA/FBI guidance to disable Telnet; the Nigerian CERT 2026 advisory to block port 23. No credentials were repeated. Gave the owner a one-line pitch for management.

## Outcome

- ✅ Impact: owner has citable sources for the Telnet risk
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: add sources to security report / guide
- 🧠 Reflection: earlier wording sounded hedged; state clearly what is proven vs documented
