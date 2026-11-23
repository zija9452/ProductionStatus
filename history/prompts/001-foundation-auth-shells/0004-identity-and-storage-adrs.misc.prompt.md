---
id: 0004
title: Identity and storage ADRs
stage: misc
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: 001-foundation-auth-shells
branch: 001-foundation-auth-shells
user: zijayaseen15
command: /sp.adr
labels: [adr, auth, storage]
links:
  spec: specs/001-foundation-auth-shells/spec.md
  ticket: null
  adr: history/adr/0001-identity-and-access-control.md, history/adr/0002-file-storage-architecture.md
  pr: null
files:
  - history/adr/0001-identity-and-access-control.md
  - history/adr/0002-file-storage-architecture.md
tests:
  - none
---

## Prompt

Better Auth with role + department fields on user (vs organization plugin) and server-side scoping strategy; also customer vs staff separation (email vs username) and office-share storage spike

## Response snapshot

Created two clustered ADRs: ADR-0001 Identity and Access Control (Better Auth, customer email/Google vs staff username, roles/department fields, double role cookie, server guards, rate limit) and ADR-0002 File Storage Architecture (lib/storage abstraction, routing table, Cloudinary now → R2 later, office share via File System Access API, spike). No existing ADRs, no conflicts.

## Outcome

- ✅ Impact: key decisions recorded before tasks
- 🧪 Tests: none
- 📁 Files: 2 ADRs
- 🔁 Next prompts: /sp.tasks
- 🧠 Reflection: both ADRs pass significance test (cross-cutting, alternatives, long-term)

## Evaluation notes (flywheel)

- Failure modes observed: none (no over-granular ADRs)
- Graders run and results (PASS/FAIL): clustered + alternatives + pros/cons + concise: PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
