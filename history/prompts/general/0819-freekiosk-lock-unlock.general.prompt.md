---
id: 0819
title: FreeKiosk lock and unlock
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","tablet","freekiosk"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0819-freekiosk-lock-unlock.general.prompt.md
tests:
 - none
---

## Prompt

unlock kese krte hen ?? or lock ??mjhe nhia  rha he samjh

## Response snapshot

Step by step from the FreeKiosk docs (README, FAQ, installation). To lock: tap the hidden button in the bottom-right corner 5 times, enter the PIN, set the URL and PIN, turn on Launch on Boot, then tap Start Kiosk Mode. To unlock: tap the bottom-right corner 5 times, enter the PIN, then Exit Kiosk Mode. There is no default PIN; it is set at setup and is 4–6 digits. Without Device Owner the lock is partial (Back, Home and notifications still work, and staff can leave without the PIN). With Device Owner (the one adb command, with no Google, Samsung or other accounts on the device) the lock is complete. A forgotten PIN means a factory reset or removing Device Owner with adb. FreeKiosk's camera limit still applies.

## Outcome

- ✅ Impact: how-to only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: Device Owner setup help if needed.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
