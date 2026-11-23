---
id: 0003
title: Foundation implementation plan
stage: plan
date: 2026-10-20
surface: agent
model: claude-opus-5-5
feature: 001-foundation-auth-shells
branch: 001-foundation-auth-shells
user: zijayaseen15
command: /sp.plan
labels: [plan, nextjs, better-auth, drizzle, storage]
links:
  spec: specs/001-foundation-auth-shells/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-foundation-auth-shells/plan.md
  - specs/001-foundation-auth-shells/research.md
  - specs/001-foundation-auth-shells/data-model.md
  - specs/001-foundation-auth-shells/contracts/auth-and-access.md
  - specs/001-foundation-auth-shells/quickstart.md
  - CLAUDE.md
tests:
  - none
---

## Prompt

Use the full /sp.plan block of section "2. Feature 001: Foundation" in SPECKIT_COMMANDS.md as the technical direction. Also account for the clarifications in the spec: staff log in with username + password (Better Auth username plugin), user can hold Incharge + Designer of the same department (roles list + sidebar role switch), customers have required phone/WhatsApp and Google sign-ups complete a profile step, separate /staff/login page.

## Response snapshot

Produced plan (technical context, constitution check all PASS, src/ structure, 8 phases, complexity note for office-share spike), research R1–R11 (Next 16 proxy + server guards, Better Auth email/Google/username + linking + rate limit + separation hooks, roles list with double role and active-role cookie, per-request user load for deactivation, customer profile step, Resend, Neon/Drizzle, Tailwind v4 tokens, seed admin, storage enablers + share spike, testing), data model (user additional fields, customer table, later-feature target model), contracts (routes, auth endpoints, server actions, guards, CLI), quickstart. Agent context updated.

## Outcome

- ✅ Impact: feature 001 ready for /sp.tasks
- 🧪 Tests: none (plan stage)
- 📁 Files: plan.md, research.md, data-model.md, contracts/auth-and-access.md, quickstart.md, CLAUDE.md
- 🔁 Next prompts: /sp.adr, /sp.tasks
- 🧠 Reflection: share spike result may change storage design; check early

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): constitution check PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
