---
id: 1281
title: Check SSH and ADMS on machines
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "ssh", "hardware", "purchase"]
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

internet se dekho , k secure shell or adms hen is me ??

## Response snapshot

Web search + official ZKTeco pages. SenseFace 2A: ADMS listed; firmware "AC push and can convert to TA push", BEST protocol for ZKBio Zlink; "HTTPs / SSH Backend Access"; Wi-Fi optional; 3,000 face/finger (standard) or 1,500 (entry); a backup-battery variant exists. SenseFace M2F-LR (shared page with SenseFP M2): ADMS listed; "HTTPs / SSH Backend Access"; Wi-Fi optional (flyer omitted it); 2,000 mAh battery optional; 500 face / 1,000 finger/card/user; TA push not explicitly stated. Explained: ADMS = what our app needs (device pushes to our server); SSH = technician back door, not needed, should stay off/strong password. Recommendation unchanged: SenseFace 2A, confirm TA push + custom server URL with dealer, ask for Wi-Fi and battery variants. Corrected earlier table (M2F-LR can have Wi-Fi; 2A has battery version).

## Outcome

- ✅ Impact: both machines confirmed ADMS + HTTPS/SSH on official pages
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer quote with exact variant
- 🧠 Reflection: flyers dropped options (Wi-Fi, battery); always check official page
