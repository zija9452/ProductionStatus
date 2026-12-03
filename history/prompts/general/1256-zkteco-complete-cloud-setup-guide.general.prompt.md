---
id: 1256
title: ZKTeco complete cloud setup guide
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "guide", "attendance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/CLOUD-SETUP-GUIDE.md
tests:
 - none
---

## Prompt

mjhe complete bta do , k me dekh kr skun whi complete , me wapis nhi aun gi na ?

## Response snapshot

Checked this PC's network (ipconfig): office gateway 192.168.1.1, DNS 192.168.1.1. Wrote ZKPortal/CLOUD-SETUP-GUIDE.md: a single-visit guide (check that the option exists, otherwise stop; set mask, gateway and DNS; enter server address and port 80, HTTPS and proxy off; check the icon and a test punch; undo steps). Said honestly that one visit is enough only if the app receiver is built first, because the server address does not exist yet; a test punch will confirm whether Vercel's HTTPS redirect needs a relay. Offered to build the receiver now.

## Outcome

- ✅ Impact: one-visit guide with the real network numbers
- 🧪 Tests: none
- 📁 Files: ZKPortal/CLOUD-SETUP-GUIDE.md
- 🔁 Next prompts: build the /iclock receiver and fill in the server address
- 🧠 Reflection: the order (receiver first, then the machine visit) is what avoids a second trip
