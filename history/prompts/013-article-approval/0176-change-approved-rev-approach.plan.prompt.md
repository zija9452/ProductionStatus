---
id: 0176
title: Approach to change an approved Rev
stage: plan
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["approval","rev-tagging","plan"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

ab customer ne 1st approved kr dia he lekin use 3rd krna he approved ab kia kre wo ?? sb to locked ho chuka he , or us ne khud approved kia to bina admin knowledge k wo dusra approved bhi nhi kr skta , to wo ab kia kre ga , whats the best approach for thi s

## Response snapshot

Recommended: before an order uses the article, the customer can switch the approval themselves ("✓ Approve Rev 3 instead" in Earlier revisions), and Admin gets a bell "changed approval Rev 1 → Rev 3". Once an order is placed with the article, it is locked for the customer, who asks Admin in chat; Admin can change the approved Rev (pending item). Risk: order pictures are read live from approvedRev (getRequest sourcePics), so a change after the order would silently change the order's pictures. Asked the owner to confirm.

## Outcome

- ✅ Impact: approach proposed, waiting for the owner
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner confirms → build
- 🧠 Reflection: the order reads the approved pictures live

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
