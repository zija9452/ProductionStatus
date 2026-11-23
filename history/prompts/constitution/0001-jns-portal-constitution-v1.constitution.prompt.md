---
id: 0001
title: JNS portal constitution v1
stage: constitution
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: none
branch: master
user: zijayaseen15
command: /sp.constitution
labels: [constitution, governance, storage, offline]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - .specify/templates/tasks-template.md
tests:
  - none
---

## Prompt

Create the constitution for the "J&S Sportswear Production Status Portal". Use the full principle list and tech constraints written in section "1. /sp.constitution" of SPECKIT_COMMANDS.md (principles 1-12, tech constraints, communication). Read SESSION_HISTORY_AND_SPEC.md and prototype/prototype.html before writing.

## Response snapshot

Wrote constitution v1.0.0 with 12 principles (prototype fidelity, brand, data isolation, workflow integrity, send-back rule, locked submissions, test-first domain logic, type safety, simplicity, customer notifications, real users not demo, administration of accounts), a Technology & Storage Constraints section (Vercel, Neon/Drizzle, Better Auth, Firestore signal-only, Resend, Cloudinary for customer files + mockup images, office share \\srv-1\F\JNS Portal for print files via File System Access API, offline auto-sync), workflow gates and governance. Updated tasks-template test note to make domain tests mandatory.

## Outcome

- ✅ Impact: project principles ratified; plan Constitution Check gates now derive from them
- 🧪 Tests: none (documentation)
- 📁 Files: constitution.md, tasks-template.md
- 🔁 Next prompts: /sp.specify feature 001 foundation
- 🧠 Reflection: storage split (cloud vs office share) is the riskiest constraint; validate File System Access API on the UNC share early in feature 001

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): placeholder check PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
