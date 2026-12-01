---
id: 1177
title: Wi-Fi profile page explained
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "wifi-profile"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1177-wifi-profile-page-explained.general.prompt.md
tests:
 - none
---

## Prompt

(pasted twice) Note: This policy is applicable for non-Samsung devices provisioned as Device Owner/Profile Owner and Samsung devices, unless specified otherwise in respective parameters
Wi-Fi

Wi-Fi SSID

Connect to this Wi-Fi automatically

MAC Address Randomization Type
13

Persistent MAC Address

Security type
None
Configure Proxy 4

Proxy settings
None

## Response snapshot

This is the left-menu Wi-Fi profile: it gives a Wi-Fi network (name + password) to the tablets from the console. It does not block or lock anything. Optional. If used: SSID PTCL FF-5G, Connect automatically ON, MAC Persistent, Security WPA/WPA2 PSK + router password, Proxy None. Benefit: when the router password changes, send a new Wi-Fi profile from the console before the old Wi-Fi stops (TABLET_KIOSK_PLAN.md 481). Don't save it empty or with a wrong password. The lock-out risk is only Wi-Fi rules in the Restrictions profile.

## Outcome

- ✅ Impact: explained; optional fill-in values given.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: offline Pause Kiosk test
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
