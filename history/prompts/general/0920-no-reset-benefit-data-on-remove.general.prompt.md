---
id: 0920
title: No-reset benefit, data on remove
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","adb","backup","decision"]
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

mtlb faida , bd me ye kiosk remove krun gi to data to phr bhi delte ho jaye ga na?

## Response snapshot

Honest answer: on a fully managed (device owner) tablet, full Remove Device most likely wipes it (not stated in ME ADB docs, unverified). No-reset only keeps data on the tablet; during kiosk it's reachable only via Pause Kiosk or by disassociating the kiosk profile (both keep data). Either way data must be backed up to laptop. Recommendation: backup to laptop, then factory reset + QR (simpler, fewer errors). If the manager needs that data on this tablet regularly, use a different tablet for production.

## Outcome

- ✅ Impact: owner can decide with clear trade-off.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner's decision
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
