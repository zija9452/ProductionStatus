---
id: 0009
title: Customer data in cloud
stage: general
date: 2026-10-24
surface: agent
model: claude-opus-5-5
feature: none
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["storage", "cloudinary", "neon", "defaults"]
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

acha dekho , customer ko dikhane wala data to hm cloud db me rkhen ge na , jese k admin jo mockups bhejta he customer ko , or customer jo bhejta he admin ko , ye specs and size charts

## Response snapshot

Confirmed: everything a customer sees or sends lives in the cloud: records in Neon, files in Cloudinary (already
set in .env.local); only print files, zips and shortfall fixes go to the office share. Corrected the earlier plan:
company default patterns and size charts will also be Neon rows + Cloudinary files (seed uploads them), not files
in the code's public folder; Admin can replace them.

## Outcome

- ✅ Impact: storage rule confirmed for feature 011 defaults
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: finish T008, start 011
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: earlier plan put defaults in public/, corrected
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
