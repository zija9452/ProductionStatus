---
id: 1038
title: Credentials check written to md
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security", "secrets", "docs"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - CREDENTIALS_CHECK.md
tests:
 - none (writes up the scan from PHR 1037)
---

## Prompt

.md me likh do ise

## Response snapshot

Wrote the credentials check from PHR 1037 to `CREDENTIALS_CHECK.md` at the project root, in Roman Urdu like the other root docs: result (no real credential in the repo or its history; repo not public), what was checked, a table of what is safe, the two actions as checkboxes (remove `TEST_SWITCH_KEY` from Vercel and redeploy; check Admin → Users for `e2e` accounts, and use a separate Neon branch for tests), and two notes for later (Comm Key from env, never paste a password into chat). The file holds no secret values: only file:line references and variable names, so it is safe to commit.

## Outcome

- ✅ Impact: the check and its open actions are saved in the project
- 🧪 Tests: none
- 📁 Files: CREDENTIALS_CHECK.md
- 🔁 Next prompts: tick the two actions when done
- 🧠 Reflection: none
