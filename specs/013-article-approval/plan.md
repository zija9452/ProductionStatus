# Implementation Plan: Article-wise mockup approval

**Branch**: `013-article-approval` | **Date**: 2026-10-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/013-article-approval/spec.md`

## Summary

Each article of a mockup request is revised and approved on its own. Revision pictures get the article they belong to
(`request_file.item_id`, already in the schema); articles get an approval state on `request_item`; a pure domain module
decides when the customer's (or Admin's phone) decisions move the request (back to Admin for changes, or Approved).
The designer's Submit Rev shows one upload box per open article. Orders pick approved articles, also from mockups that
are not fully approved, and each order line links its mockup article to show the approved picture. Requests from
before the feature (`article_wise = false`) keep today's whole-request flow.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node 24
**Primary Dependencies**: Next.js 16.4 (App Router, Server Actions, cacheComponents), React 19, Drizzle 0.45, zod 4, Tailwind 4 — no new packages
**Storage**: Neon Postgres (one migration, columns only); revision pictures on Cloudinary as today
**Testing**: Vitest (domain), Playwright (main flow)
**Target Platform**: web (staff app + customer portal), all screen sizes
**Project Type**: single Next.js web app
**Performance Goals**: no new queries per list row; request detail adds one grouped read of items + files (already loaded)
**Constraints**: legacy requests unchanged; state changes only via `lib/domain`; history row per change in the same transaction
**Scale/Scope**: requests with up to ~20 articles, revisions up to ~10

## Constitution Check

| Principle | Status |
|---|---|
| I Prototype fidelity | Owner-approved change (2026-10-27) to the prototype's whole-request approval; layout reuses existing cards, chat and buttons. ✅ |
| II Brand | Existing tokens and components only. ✅ |
| III Data isolation | `decideArticle` checks the customer owns the request; staff actions keep role + department checks; uploads keep the request's key prefix. ✅ |
| IV Workflow integrity | New pure module `lib/domain/articles.ts` (`validateRevisionFiles`, `planArticleDecision`, `articleStatus`); every decision writes history in the same transaction. ✅ |
| V Send-back rule | "Request changes" on an article needs a note; the final move to Admin counts `customerChanges`. ✅ |
| VI Locked submissions | Articles cannot be added/removed after submit; only decisions change. ✅ |
| VII Test-first | Vitest for the domain module first; Playwright `article-approval.spec.ts`. ✅ |
| VIII Type safety | zod inputs for new actions; typed Drizzle columns. ✅ |
| IX Simplicity | Columns on existing tables, no new table or service. ✅ |
| X Customer notifications | Bell on send / move as today; decision rows go to history. ✅ |

Post-design re-check: no violations; Complexity Tracking empty.

## Project Structure

### Documentation (this feature)

```text
specs/013-article-approval/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/server-actions.md
├── checklists/requirements.md
└── tasks.md            (/sp.tasks)
```

### Source Code (touched)

```text
drizzle/0025_article_approval.sql                 # new columns (request.article_wise, request_item.*)
src/lib/db/schema/request.ts                      # columns
src/lib/domain/articles.ts                        # NEW pure rules (+ tests/unit/articles.test.ts)
src/lib/requests/workflow.ts                      # submit check, applyArticleDecision (tx + history)
src/app/(portal)/portal/[tab]/actions.ts          # submit sets article_wise; decideArticle; order picks subset + sourceItemId
src/app/(staff)/app/work-actions.ts               # revision upload with itemId; adminDecideArticle
src/lib/requests/queries.ts                       # getRequest fields; approvedMockups (approved articles + pictures)
src/components/work/StaffChat.tsx / ChatMoves.tsx  # designer Submit Rev: one upload box per open article
src/components/requests/ArticleRevisions.tsx      # NEW: pictures grouped by article (staff + customer views)
src/components/requests/CustomerActions.tsx       # per-article Approve / Request changes
src/components/requests/OrderWizard.tsx           # tick approved articles, show approved picture
src/components/requests/OrderDetails.tsx          # order line shows its approved picture
tests/e2e/article-approval.spec.ts                # NEW main flow
```

**Structure Decision**: single Next.js project as today; one new domain module and one new view component.

## Key decisions (see research.md)

1. `request.article_wise` flag separates new and legacy requests (R1).
2. Revision pictures use the existing `request_file.item_id` (R2).
3. Article state on `request_item` (`approved_rev`, `approved_by`, `decision_rev`, `change_note`) (R3).
4. Pure `planArticleDecision` moves the request only after the last open article is decided (R4).
5. Orders link `source_item_id` and may order a subset of approved articles, before the mockup is fully approved (R7).

📋 Architectural decision detected: per-article approval state on request items with a legacy flag, instead of per-request approval. Document reasoning and tradeoffs? Run `/sp.adr article-wise-mockup-approval`

## Risks

- **Mixed views**: legacy and article-wise requests side by side → every view branches on `article_wise`; e2e covers both.
- **Order rule change** (subset of articles): existing order e2e must be updated with the new picker.
- **Large revisions**: many articles × pictures → uploads stay direct-to-cloud with progress, as today.

## Complexity Tracking

None.
