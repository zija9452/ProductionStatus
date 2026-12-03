---
id: 1299
title: ADMS push plus local pull
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "port-4370", "zkbiotime-net", "architecture"]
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

(pasted text) Dual Server Setup Kaise Kaam Kare Ga? Koi bhi standard attendance machine apne settings mein sirf ek hi ADMS Server URL save karti hai. Do jagah data bhejne ke liye aap in do mein se koi ek tareeqa istemal kar sakte hain:
• Tareeqa 1: ADMS Push + Local Pull (Sab se Aasan)
    • Aap ke Server ke liye (ADMS): Machine ke Cloud Server settings mein apne server ka URL/IP daal dein. Jaise hi koi punch kare ga, real-time data direct aap ke portal aur mobile app par chala jaye ga.
    • Un ke Software ke liye (LAN / Port 4370): Un ka local software (maslan ZKTime.Net ya BioTime) उसी network par IP address (Port 4370) ke zariye machine se data pull karta rahe ga. Dono systems bina kisi rukawat ke ek hi waqt mein kaam karte rahen ge.

 ye ho skta he >?

## Response snapshot

Yes, possible, and simplest if two conditions hold. Found the flyer's "ZKBioTime 3.4" is likely ZKBio Time.Net 3.4 (ZKTeco lists 3.4.3.7, a Windows desktop app, ZKTime.Net line) which reads machines over LAN port 4370 - fits this method. Benefits: machine pushes to us, PC can be off (machine keeps punches until PC reads), our server never asks, their software keeps add/delete users. Conditions: (1) SenseFace 2A must answer on 4370 while ADMS is on (push-firmware devices may not; our MB20 answers 4370); (2) dealer software must be the .Net pull version, not web ZKBioTime 8/9 (push only, cannot pull). Only one pull program at a time. Not officially documented; community reports it works. Dealer questions + test plan given. Preferred over relay if conditions hold.

## Outcome

- ✅ Impact: simpler architecture candidate found
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer answers on 4370 + exact software
- 🧠 Reflection: version clue (3.4) matters; verify on device
