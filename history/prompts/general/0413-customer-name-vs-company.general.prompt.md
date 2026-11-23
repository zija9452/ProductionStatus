---
id: 0413
title: Customer name vs company name
stage: explainer
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["customer", "explainer"]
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

ok m now tell me jo ye customer likha ata he , to kia hm customer se us ki company nam lete hen ? or customer details me name and company name lete hen ? or ye jo side panel and all dept me jo customer kja name ata he ye company name hota he ya us ka name?

## Response snapshot

The customer gives only "Club / company name", phone and email (sign up / complete profile / profile dialog). No person's name is asked; sign up stores the club name as the user's name too. Everywhere staff see "Customer" (side panel, departments, artwork, job sheet, Admin → Customers) it is customer.clubName, the club/company name. Offered to add a contact person's name if wanted.

## Outcome

- ✅ Impact: owner knows what "Customer" shows
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe add a contact person name field
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
