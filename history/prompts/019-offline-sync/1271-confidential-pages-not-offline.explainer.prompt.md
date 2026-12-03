---
id: 1271
title: Confidential pages not offline
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["privacy", "administration", "offline"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - previous 3100 check: 0 administration pages saved; Customers offline → fallback
---

## Prompt

users , customers , employees , or folder key , ye na ho sync offline

## Response snapshot

Confirmed from code and the earlier test: Users, Customers, Employees (Departments) and Folder PIN (Settings) are all under /app/administration, which the SW never saves (NetworkOnly → offline fallback); they are excluded from page saving and list saving. Order details and Admin's order summary contain no phone, email, password or PIN (grep). The PIN is only checked by a server action, never stored on the device.

## Outcome

- ✅ Impact: Confirmed; no change needed.
- 🧪 Tests: previous checks
- 📁 Files: none
- 🔁 Next prompts: Test passwords ok?; continue testing.
- 🧠 Reflection: Path-based exclusion covers whole sections safely.

## Evaluation notes (flywheel)
