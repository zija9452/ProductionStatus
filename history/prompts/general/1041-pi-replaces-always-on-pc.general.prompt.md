---
id: 1041
title: Pi replaces always-on PC
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "raspberry-pi"]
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

so for this case , we wont need a pc which 24 hrs on ?

## Response snapshot

Correct: no PC. The Pi itself stays on 24 hours, but it is a small, silent board with no screen that draws a few watts, like a router. Needs: power, the office router and internet. If the Pi or the internet is down, the app gets no new punches. When it comes back, the Pi catches up from the machine's logs. Open decision: during an outage, block staff (safe) or let them in on their last known status. Optional: a small UPS or power bank for the Pi and router.

## Outcome

- ✅ Impact: confirmed no PC needed; raised the outage-behaviour decision
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: outage rule; start building
- 🧠 Reflection: none
