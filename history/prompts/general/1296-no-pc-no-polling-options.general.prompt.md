---
id: 1296
title: No PC no polling options
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "zkbiotime", "firestore", "neon", "architecture"]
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

well , fix ye he k pc hamesha on nhi rhe ga , ormeri machine br br nhi puche gi mtlb mera server , ab btao kia kr skty hen

## Response snapshot

Constraints: office PC not always on; our server must not poll. Then machine must push to our Vercel app (ADMS). Options: A (free) machine -> Vercel -> Neon + Firestore signal; helper on office PC listens to Firestore (no polling), copies new punches into ZKBioTime, catches up at PC start; ZKBioTime for reports only, users managed from our app. B (paid cloud server) ZKBioTime on cloud, Vercel relays every request to it and back; all ZKBioTime features, no polling. Warned: in ADMS the machine itself checks in every ~30s for commands; that handler must not touch Neon (answer from Firestore/nothing) or Neon never sleeps. Recommended A first, B if admin needs ZKBioTime to manage users.

## Outcome

- ✅ Impact: final two options under user's constraints
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: admin choice A or B
- 🧠 Reflection: machine heartbeat cost on Neon is the hidden risk
