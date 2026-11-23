---
id: "0097"
title: "Article approval tasks"
stage: tasks
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: /sp.tasks
labels: ["tasks"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/013-article-approval/tasks.md
tests:
  - none
---

## Prompt

/sp.tasks 013-article-approval

## Response snapshot

20 tasks: setup migration (T001), foundational domain rules with tests first + queries + view (T002–T006), US2 designer
per-article upload (T007–T009), US1 customer decisions (T010–T012), US3 staff review + Admin phone decisions
(T013–T014), US4 orders (T015–T018), polish e2e + progress (T019–T020). MVP = phases 1–4.

## Outcome

- Impact: ready to implement.
- Next prompts: implement T001 onward.
