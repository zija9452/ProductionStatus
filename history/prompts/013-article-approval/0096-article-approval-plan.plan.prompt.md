---
id: "0096"
title: "Article approval plan"
stage: plan
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: /sp.plan
labels: ["plan", "mockup", "approval", "orders"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/013-article-approval/plan.md
  - specs/013-article-approval/research.md
  - specs/013-article-approval/data-model.md
  - specs/013-article-approval/contracts/server-actions.md
  - specs/013-article-approval/quickstart.md
tests:
  - none
---

## Prompt

to kro

/sp.plan 013-article-approval: per-article revision pictures, per-article customer/Admin decisions, orders from approved articles; legacy requests keep the whole-request flow.

## Response snapshot

Committed prior work (3a35369) and the spec (403f6b3). Plan: request.article_wise flag, revision pictures via existing
request_file.item_id, article state columns on request_item (approved_rev, approved_by, decision_rev, change_note,
source_item_id), pure lib/domain/articles.ts (validateRevisionFiles, planArticleDecision), new decideArticle /
adminDecideArticle actions, per-article upload boxes, grouped revision views, order picks a subset of approved
articles linked by source_item_id. Constitution check passes; ADR suggested.

## Outcome

- Impact: ready for /sp.tasks.
- Tests: none yet
- Files: plan, research, data-model, contracts, quickstart
- Next prompts: /sp.tasks then implement.
