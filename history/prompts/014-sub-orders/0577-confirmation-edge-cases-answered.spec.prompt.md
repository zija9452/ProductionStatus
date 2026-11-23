---
id: 0577
title: Confirmation edge cases answered
stage: spec
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "spec", "edge-cases"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/016-order-confirmation/spec.md
 - specs/016-order-confirmation/checklists/requirements.md
tests:
 - none
---

## Prompt

est print me nhi jati confirmation , wo to puch lete hen na direct customer se, 2.ok , 3. ok, 4 , ok lekin confirmation kholy ga kon , admin ?? agr ans a jaye to ? khule gi kese ? 5.ok 6.ok , 7 mtlb ?

## Response snapshot

Spec updated:
- No confirmation at all during a test print (FR-015 and the edge case).
- A confirmation becomes Confirmed by itself when the answer reaches the designer (FR-006).
Explained the rest:
- The designer opens a confirmation; Admin only cancels one raised by mistake.
- When the answer comes back, the lock or held pieces open by themselves.
- Edge case 7 (two people acting at once) explained with an example.

## Outcome

- ✅ Impact: edge cases settled except the owner reading 7
- 🧪 Tests: none
- 📁 Files: spec + checklist
- 🔁 Next prompts: /sp.plan
- 🧠 Reflection: none
