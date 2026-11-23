---
id: 0581
title: Connection error toast
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["errors", "toast", "network"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/Toast.tsx
tests:
 - npx tsc --noEmit (pass); eslint (clean)
---

## Prompt

Error event ka error q ata he ?

acha kher ye erro ui pr internet connection error show kro na

## Response snapshot

ToastProvider (staff and portal) now listens for unhandled promise rejections. When the reason is a bare Event or a failed fetch or socket (isConnectionError), it shows the NET_ERROR toast ("Connection problem. Check the internet and try again.") and marks the event handled. Pages that fail to load already show ErrorScreen. Checked the Next 16 dev overlay source (use-error-handler.js): it does not read defaultPrevented, so in development the red "Error event" box still shows alongside the toast. In production there is no overlay, so users see only the toast.

## Outcome

- ✅ Impact: users see the internet message instead of nothing or technical text
- 🧪 Tests: typecheck, lint
- 📁 Files: Toast.tsx
- 🔁 Next prompts: send a screenshot if it repeats, to fix the source
- 🧠 Reflection: none
