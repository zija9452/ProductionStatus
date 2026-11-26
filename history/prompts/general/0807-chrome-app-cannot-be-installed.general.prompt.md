---
id: 0807
title: Chrome app cannot be installed
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["pwa","chrome","install"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0807-chrome-app-cannot-be-installed.general.prompt.md
tests:
 - none
---

## Prompt

uchrome pr ye app ., this app cannot be installed q a rha he ??

## Response snapshot

Cause: the app is not installable. It has no web app manifest (no src/app/manifest.ts, nothing in public/), no PNG icons at 192 and 512 (only public/jns_logo.svg, set as the favicon in src/app/layout.tsx:23), and no name, start_url or display settings. Chrome only installs a site that has a manifest with these and is served over HTTPS or localhost. Proposed fix: add src/app/manifest.ts and icon-192.png / icon-512.png made from jns_logo.svg. Asked the owner to confirm the start page (/app or /portal) before building it.

## Outcome

- ✅ Impact: diagnosis only, no code change.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: owner confirms the start page, then add the manifest and icons.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
