---
id: 0512
title: Designing employees missing cause
stage: misc
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","employees","departments","data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

No Designing (Filing team) employees yet (Administration → Departments) , mene designing k employee nhi dale hue hen ? jo ye a rha he

## Response snapshot

Cause: shortfall form's mistakeStaff looks for employee.stage = 'designing' and team = 'filing' (built-in key). On
2026-11-14 built-in departments were deleted and the owner's own were added: "Graphics Filing" (key graphics-filing,
5 employees) and "Graphics Mockup" (graphics-mockup, 3), no team. Proposed data fix (no code): add built-in Designing
(key designing), move those 8 employees to designing with team filing/mockup, then remove the two empty graphics
departments. Waiting for a clear yes before changing data.
