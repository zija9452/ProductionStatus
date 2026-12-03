---
id: 1289
title: What is our server DB or Vercel
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "vercel", "neon", "architecture"]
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

what would be our server? a direct db ? or a vercel ?

## Response snapshot

Our server = the Next.js app on Vercel (vercel.json, region sin1), not the DB directly. Machine only speaks HTTP (iclock push protocol), cannot talk to Postgres. Flow: machine -> Vercel route /iclock/cdata -> saves punches in Neon -> app reads them. Notes: Vercel redirects HTTP to HTTPS, so machine must use HTTPS port 443 (SenseFace 2A lists HTTPS; CLOUD-SETUP-GUIDE.md port 80/HTTPS off must change). Relay to office ZKBioTime: Vercel can't reach PC behind office router directly; needs PC reachable (tunnel) and retries via cron, to design later. ADR suggested.

## Outcome

- ✅ Impact: server choice clarified (Vercel + Neon)
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: build /iclock route; ADR for attendance routing
- 🧠 Reflection: HTTPS on device must be tested with real 2A
