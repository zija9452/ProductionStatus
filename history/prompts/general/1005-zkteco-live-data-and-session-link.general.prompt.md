---
id: 1005
title: ZKTeco live data and session link
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "access", "explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read-only scripts in scratchpad, deleted)
tests:
 - none
---

## Prompt

ok , ab mjhe zkt eco ka live data do ,  me ise edit update delete kr skti hun , leki data bs read k liye use hoga ? hmy kse pta chle ga k checkin hua ya checkout? or duplicate punch ? aj ka live data dikhana tareeqa .md ki file me he , or mjhe ise session se conect krna he app k , wo bhi btao or ye bhi k nam ki details k ilwa kia kia details hen employee ki

## Response snapshot

Read the MB20 (192.168.1.81) live, read-only: 131 users, 36,943 records. Today 2026-11-28: 67 people punched, 1 punch each, no duplicates. Punch state is always 255 (the machine does not store in/out); status 1 = fingerprint, 15 = face. Last 30 days: 1681 person-days have 2 punches, 98 have 1, 16 have 3; 8 repeats were within 5 min. Check-in/out is therefore derived: first punch = in, last = out, repeats within a few minutes = duplicate. User fields: uid, user_id (employee no.), name, privilege (1 admin), card (6 have one), group (empty), password (not read). Writes are possible over the protocol (users, clear all logs) but a single punch cannot be edited; recommend the device stays read-only and corrections live in the app. Session link: a sync agent on an office PC (or the device's ADMS push) sends punches to the app; staff user gets an attendance ID; getUser checks today's punches.

## Outcome

- ✅ Impact: explained data model and integration options; nothing changed in code or device
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: choose sync method and access rule, then build
- 🧠 Reflection: in/out must be inferred since punch state is 255
