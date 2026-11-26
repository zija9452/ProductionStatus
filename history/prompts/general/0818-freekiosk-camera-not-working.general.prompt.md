---
id: 0818
title: FreeKiosk camera not working
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","tablet","camera","upload"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0818-freekiosk-camera-not-working.general.prompt.md
tests:
 - none
---

## Prompt

ye jo meneapp ka nam btaya he is pr camera nhi chlta he

## Response snapshot

Cause: our app takes photos through plain <input type="file" accept="image/*"> (for example src/components/work/Shipments.tsx:330 and src/components/work/Artwork.tsx:403). Inside FreeKiosk's WebView that needs native file-chooser support (onShowFileChooser). Without it, the tap does nothing, which is a common WebView limit. Nothing in our code can fix it inside FreeKiosk. Options: (1) split the tablets: FreeKiosk where no upload is needed, and a Chrome-based lock for the camera and shipment.pictures tablets; (2) ManageEngine MDM free edition (up to 25 devices; kiosk in the free tier still to be verified) with Chrome or the installed app as the single kiosk app, so the camera works through Chrome; (3) Fully Kiosk Browser handles camera uploads but its kiosk is paid. Recommended (2) for all tablets if the free tier's kiosk works, otherwise (1).

## Outcome

- ✅ Impact: diagnosis and options; no code change.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: try ManageEngine kiosk on the camera tablet.
- 🧠 Reflection: the WebView upload risk was flagged earlier and is now confirmed by the owner.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
