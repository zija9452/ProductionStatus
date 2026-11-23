---
id: 0001
title: Foundation auth shells spec
stage: spec
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: 001-foundation-auth-shells
branch: 001-foundation-auth-shells
user: zijayaseen15
command: /sp.specify
labels: [spec, auth, roles, shells]
links:
  spec: specs/001-foundation-auth-shells/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-foundation-auth-shells/spec.md
  - specs/001-foundation-auth-shells/checklists/requirements.md
tests:
  - none
---

## Prompt

Foundation of the J&S Production Status Portal: authentication, roles, departments and the two app shells. Use the full feature description in section "2. Feature 001: Foundation" (the /sp.specify block) of SPECKIT_COMMANDS.md. Read SESSION_HISTORY_AND_SPEC.md §1, §2, §3 and match the prototype's login screen, customer portal layout and staff app layout.

Owner answers: 1.b , 2. designer filing incharge designer bhi hota he to use do role chahiye he , sirf whi do roles rkhe ga , isi trha mockup ka incharge bhi, 3.b

## Response snapshot

Wrote spec with 4 user stories (customer sign-up, staff role workspaces, shared prototype building blocks, first Admin), 10 edge cases, FR-001..FR-023, entities and success criteria. Resolved clarifications: separate staff login page (email+password only); only double role allowed is Incharge + Designer of the same department with a sidebar role switch; PIN login deferred to feature 010. Checklist all pass.

## Outcome

- ✅ Impact: feature 001 spec ready for /sp.clarify and /sp.plan
- 🧪 Tests: none (spec stage)
- 📁 Files: spec.md, checklists/requirements.md
- 🔁 Next prompts: /sp.clarify, /sp.plan
- 🧠 Reflection: double role changes the data model (roles list per user) and nav; carry into plan

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): spec quality checklist PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
