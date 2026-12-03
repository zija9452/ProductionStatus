---
id: 1322
title: Explain speed plan in detail
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "performance", "plan", "explainer"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

al (meri salah):
1. Background save ko alag raste par daalein: ise Server Actions se hata kar aam fetch wale API route par le jayen. Phir wo aap ke clicks wali line mein khara hi nahi hoga, aur buttons foran chalenge.
2. Saath mein T067: 50 details ek request mein.
3. Aur T066: "kuch badla?" wala chhota check, taaki kuch na badla ho to save chale hi nahi.

In teenon se site tez hogi aur Vercel/Neon ka use bhi kam hoga. Kya main ye bana doon?

 detail me btao ge ise ?

## Response snapshot

Explained the three steps in plain words with analogies.

1. Separate route: GET/POST /api/sync/* route handlers instead of Server Actions. They run outside Next.js's one-at-a-time action queue, so clicks no longer wait. They keep the same permission checks and reuse the same functions.
2. Packets of 50 details per call: about 50× fewer Vercel calls and network round trips. Neon queries stay similar (or fewer later), and Neon's limit is awake time.
3. "Changed since?" check: one small call returns the latest change time. request.updated_at does not move on history-only changes (chat), so the check also reads the latest history, shortfall and confirmation times. If nothing changed, the whole run is skipped. The stamp is system-wide (simple); a per-account stamp is more work.

Also covered:
- before/after numbers: Admin ~70 calls per 15 minutes → 1 when idle;
- what stays the same;
- risks: permission checks, Vercel time limit, a missed change (fixed by one full check a day instead of re-downloading everything);
- work order and tests.
Asked for approval.

## Outcome

- ✅ Impact: Plan explained; no code change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: implement after approval
- 🧠 Reflection: chat-only changes don't bump request.updated_at; the stamp must include history.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): step 1 first
