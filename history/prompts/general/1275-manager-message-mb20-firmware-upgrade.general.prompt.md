---
id: 1275
title: Manager message MB20 firmware upgrade
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "mb20", "firmware", "management"]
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

(pasted advice: MB20 has non-ADMS firmware; send serial EUF7235200042 + System Info photo to ZKTeco Pakistan support for ADMS firmware; flash by USB; check platform/version so the wrong file is not flashed)

ab me kia kahun manager ko ? k wo upgrade krwa den

## Response snapshot

Gave a short Roman Urdu message for the manager: why (app needs punches without an office PC; current firmware has no Cloud; tested and confirmed), what to ask ZKTeco Pakistan / authorized dealer (ADMS/Cloud firmware for MB20, serial EUF7235200042, platform ZLM60_TFT, firmware Ver 6.60 Apr 13 2022), conditions (only ZKTeco/authorized dealer flashes; data backup first; ask cost, time, and whether HTTPS works), and the fallback (small box, option C). Noted that platform and version are already known so no screen photo is needed, and that the pasted claim that the serial is "new" is unverified.

## Outcome

- ✅ Impact: ready-to-send message to management
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer reply; data backup before flashing
- 🧠 Reflection: keep the device's own read values as the source, not the pasted guess
