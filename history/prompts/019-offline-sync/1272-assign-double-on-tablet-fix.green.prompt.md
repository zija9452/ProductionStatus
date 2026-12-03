---
id: 1272
title: Assign double on tablet fix
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["ui", "responsive", "bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StageTop.tsx
tests:
 - temp Playwright screenshots: tablet 800 px overlay top 0, one visible Assign; laptop 1366 px top 48, unchanged
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG fix the ui , in tab
(interrupt) tm sahi kia krrhe ho pehle btao to , mene ye sahi krwana he k ye jo assign double double a rhe hen responsive me , jb k desktop pr sahi he ek hi
kro thk
build bhi kr dena 3100 pr

## Response snapshot

Cause: SidePanel's overlay always started 48 px down (top-12). Below 1001 px the order's DetailPanel is full screen, so its own header (Assign To…) showed above the side panel's header (Assign to Filing Incharge). Fix: `fixed inset-0 min-[1001px]:top-12`, matching DetailPanel's breakpoint. Explained it in Roman Urdu before verifying, as the owner asked. Verified with screenshots at 800 and 1366 px. Rebuilt 3100.

## Outcome

- ✅ Impact: One Assign row on tablets/phones; desktop unchanged.
- 🧪 Tests: screenshot checks
- 📁 Files: StageTop.tsx
- 🔁 Next prompts: Owner checks on 3100.
- 🧠 Reflection: Explain the plan before acting when the owner asks "what are you doing".

## Evaluation notes (flywheel)
