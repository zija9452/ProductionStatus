# Tasks: Article-wise mockup approval (013)

**Input**: `specs/013-article-approval/` (spec, plan, research, data-model, contracts, quickstart)
**Tests**: required by the constitution (VII): Vitest for `lib/domain`, one Playwright main flow.

## Phase 1: Setup

- [x] T001 Add columns to `src/lib/db/schema/request.ts`: `request.articleWise` (boolean, default false); `requestItem.approvedRev`, `approvedBy`, `decisionRev`, `changeNote` (default ''), `sourceItemId` (uuid → request_item.id, on delete set null); generate and apply `drizzle/0025_article_approval.sql`

## Phase 2: Foundational (blocks every story)

- [x] T002 [P] Write Vitest cases first in `tests/unit/articles.test.ts`: articleStatus (open / approved / changes on sent rev), validateRevisionFiles (each open article ≥ 1 file, none for approved, every file has an article), planArticleDecision (stay / approved / changes, note required, already decided, not at client)
- [x] T003 Implement pure rules in `src/lib/domain/articles.ts` (`articleStatus`, `openArticles`, `validateRevisionFiles`, `planArticleDecision`, messages) until T002 passes
- [x] T004 Load the new fields: `getRequest` items (`approvedRev`, `approvedBy`, `decisionRev`, `changeNote`) and files (`itemId`) plus `request.articleWise` in `src/lib/requests/queries.ts`
- [x] T005 Set `articleWise: true` when a mockup request is submitted in `src/app/(portal)/portal/[tab]/actions.ts`
- [x] T006 [P] Shared view `src/components/requests/ArticleRevisions.tsx`: revision pictures grouped by article ("Article N · Jersey · Home"), "Approved in Rev N" badge, the customer's change note; legacy requests (`articleWise` false) render as today

## Phase 3: User Story 2 — Designer sends pictures per article (P1)

**Goal**: Submit Rev has one upload box per open article; approved ones locked.
**Independent test**: 3 articles, 2 approved → 1 upload box; empty box refuses Submit.

- [x] T007 [US2] Revision upload with `itemId` for article-wise requests (key `…/mockups/rev-N/<itemId>/…`, item must belong to the request) in `src/app/(staff)/app/work-actions.ts`
- [x] T008 [US2] `runStaffAction` / `applyMockupAction` accept `files[].itemId`, run `validateRevisionFiles` on `submit` for article-wise requests and store `request_file.item_id` in `src/lib/requests/workflow.ts` and `src/lib/requests/schemas.ts`
- [x] T009 [US2] Designer Submit Rev UI: one upload box per open article (title, Article N), approved articles locked with their pictures, Submit disabled until each open box has a picture, in `src/components/work/StaffChat.tsx` / `src/components/work/ChatMoves.tsx`

## Phase 4: User Story 1 — Customer decides per article (P1)

**Goal**: Approve / Request changes per article; request moves only after the last decision.
**Independent test**: approve 2, changes on 1 → back to Admin with 2 approved.

- [x] T010 [US1] `applyArticleDecision` in `src/lib/requests/workflow.ts`: in one transaction update the article, write its history row, and when `planArticleDecision` says so move the request (done / admin with `customerChanges + 1`) with a summary row; ring bells as today
- [x] T011 [US1] Server action `decideArticle` (owner check, zod) in `src/app/(portal)/portal/[tab]/actions.ts`
- [x] T012 [US1] Customer request page: per-article cards with pictures and Approve / Request changes (note) in `src/components/requests/CustomerActions.tsx` using `ArticleRevisions`; legacy requests keep the two whole-request buttons

## Phase 5: User Story 3 — Incharge / Admin review per article (P2)

- [x] T013 [US3] Staff request panel shows the revision with `ArticleRevisions` in `src/components/work/WorkList.tsx` (Detail)
- [x] T014 [US3] `adminDecideArticle` in `src/app/(staff)/app/work-actions.ts` and per-article "Customer approved / wants changes" controls for Admin when the request is with the customer (article-wise only; legacy keeps "✓ Customer approved")

## Phase 6: User Story 4 — Orders carry approved articles (P2)

- [x] T015 [US4] `approvedMockups` returns mockups with ≥ 1 approved article (article-wise) or approved legacy mockups, each article with its approved picture, in `src/lib/requests/queries.ts`
- [x] T016 [US4] Order wizard: tick which approved articles of a mockup to order (≥ 1), show the approved picture, in `src/components/requests/OrderWizard.tsx` and `src/lib/domain/order.ts` (validation)
- [x] T017 [US4] `submitOrderRequest` accepts a subset of approved articles and stores `sourceItemId` on order lines in `src/app/(portal)/portal/[tab]/actions.ts`
- [x] T018 [US4] Order views (Filing, production, customer) show each line's approved picture in `src/components/requests/OrderDetails.tsx`

## Phase 7: Polish

- [ ] T019 Playwright main flow `tests/e2e/article-approval.spec.ts` (quickstart steps 2–8)
- [x] T020 Update `PROGRESS.md` and run `npm test`, `npx tsc --noEmit`, `npm run lint`

## Dependencies

T001 → T002/T003 → T004/T005/T006 → US2 (T007–T009) → US1 (T010–T012) → US3 (T013–T014) → US4 (T015–T018) → T019–T020.
US2 comes before US1: the customer can only decide per article once pictures belong to articles.

## Parallel examples

- T002 and T006 (different files) after T001.
- T013 and T015 once US1 is done.

## MVP

Phases 1–4 (designer per-article pictures + customer per-article decisions). Orders (US4) next.
