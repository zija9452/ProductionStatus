---
id: 1025
title: Other PC software polls, not push
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "explainer"]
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

or ye software he pc me , ye bhi polling kr rha he sync kr k ?? is pr bhi push nhi kia jata ?

## Response snapshot

Yes: the other PC's ZKTeco desktop software (ZKTime.Net / Attendance Management type) pulls from the machine over TCP 4370, the same method as our script, when someone clicks Download or on its timer. The machine is not pushing to it: push is off (IclockSvrFun=0, server address 0.0.0.0). Only ZKBio Time / BioTime as a server can receive push, and only from a machine with ADMS. Option: that PC is already on during office hours, so a small sync program could run on it without a new PC. That depends on the owner's choice. Asked for the software's name or a screenshot to confirm.

## Outcome

- ✅ Impact: clarified the existing software also polls
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: software name/screenshot; decide on using that PC
- 🧠 Reflection: none
