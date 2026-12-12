---
id: 1591
title: Remove club name hint
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["portal","settings","ui","labels"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/ProfileForm.tsx
 - src/components/admin/CustomersAdmin.tsx
tests:
 - npx tsc --noEmit
 - npx eslint
---

## Prompt

Your club name shows on your mockups, orders and invoices. remove this line

(mid-turn) Club / company name , club mtlb ? or company C capital

## Response snapshot

Removed the hint line from the Profile card footer (shown while editing) in customer portal Settings. Label "Club / company name" changed to "Club / Company name" in portal Profile and Admin Add customer; explained "club" means a sports team/club customer.

## Outcome

- ✅ Impact: Line gone.
- 🧪 Tests: tsc ok, lint ok
- 📁 Files: src/components/portal/ProfileForm.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
