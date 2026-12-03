---
id: 1248
title: Analyze offline sync artifacts
stage: misc
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.analyze
labels: ["offline", "analysis", "kiosk", "risk"]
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

ok start , and abhi just complete and shortfall ho rha he ? or kia kia reh jaye ga ?

(/sp.analyze 019-offline-sync (work stays on main; SPECIFY_FEATURE=019-offline-sync))

## Response snapshot

Answered scope: phase 1 covers production Complete, shortfall next and Report shortfall, plus Sync button and read-only offline screens for all staff; the rest is later. Read-only analysis found 0 constitution violations and 12 findings, 2 HIGH:
- K1: the tablets run the site inside MDM Secure Browser (a WebView), not Chrome, so the service worker/storage support there is unproven; the T001 spike must test on the real kiosk tablet.
- I1: spec FR-007 says "screens read from the copy" while the plan is network-first with a cached fallback; reword.
MEDIUM: 5 MB vs 15 MB budget; the spec Input says "no new packages" (superseded); Dexie `forms` table missing from the data model; backoff must reset on reconnect for SC-003; ADR not yet created; "keep typing" not tested.
LOW: plan file list, SerwistProvider duplicated in T001/T024, SC-005/007 measured only manually.
Coverage 96%. Offered to apply the fixes, then start T001.

## Outcome

- ✅ Impact: Analysis done; no file changed.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: Apply remediation edits; /sp.adr; /sp.implement T001 (kiosk test).
- 🧠 Reflection: Memory about the kiosk browser surfaced the biggest real risk.

## Evaluation notes (flywheel)
