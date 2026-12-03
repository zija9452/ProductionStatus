---
id: 1269
title: Logout confirm and test passwords
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["logout", "sweetalert", "passwords", "testing"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/alerts.ts
 - src/components/auth/LogoutButton.tsx
 - scripts/set-test-passwords.ts
 - tests/e2e/offline-sync.spec.ts
tests:
 - none run (type/lint clean); script list mode run (20 staff accounts)
---

## Prompt

sb k password 12345678 save kr do ,
testing me easy rhe ga
or logout directly na ho , sweet alert aye , again confirmatio le kr logout kro

## Response snapshot

Logout now always asks via SweetAlert ("Log out?" → "Yes, log out" / "Cancel"); with waiting offline actions it shows that warning instead. Updated my offline e2e test. Wrote scripts/set-test-passwords.ts: lists by default and changes nothing without --apply; it sets the Better Auth hash plus the staff reveal copy. Ran list mode: 20 staff accounts on the Neon DB the PC uses; customers not included. Asked the owner to confirm before applying, because it is unknown whether this DB is the live one.

## Outcome

- ✅ Impact: Logout confirmation done; password change ready but not applied.
- 🧪 Tests: none
- 📁 Files: see list
- 🔁 Next prompts: Owner says ok → run with --apply.
- 🧠 Reflection: Irreversible bulk changes: dry-run list first, then explicit consent.

## Evaluation notes (flywheel)
