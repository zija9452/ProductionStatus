---
id: 0852
title: Security review and CI/CD explainer
stage: explainer
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security","ci-cd","review"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - npm audit --omit=dev (10: 4 high firebase/grpc, 6 moderate)
 - e2e rerun: session-hygiene, master-cache, rate-limit pass; admin-users 3 fail (collapsed sidebar, pre-existing)
---

## Prompt

engineering choro , secuirity btao ?? ci cd pipeline kia hoti hen ?

## Response snapshot

Security review: all server actions guarded (flagged ones use cfUser/editable helpers), portal queries scoped by customer.id, secrets never committed, hashed passwords + per-account lock. Risks: no security headers, npm audit 4 high (firebase/grpc-js), TEST_SWITCH_KEY must not be set on production (key in URL, === compare), 5-min revoke window, reversible staff passwords depend on STAFF_PASSWORD_KEY, 30-day sessions on shared tablets. Security 7.5/10. Explained CI/CD in simple terms. e2e failures traced to collapsed sidebar (pre-existing).

## Outcome

- ✅ Impact: review only
- 🧪 Tests: audit + e2e
- 📁 Files: none
- 🔁 Next prompts: add security headers; update firebase; GitHub Actions CI
- 🧠 Reflection: biggest quick wins are headers and dependency updates

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): add headers() in next.config.ts
