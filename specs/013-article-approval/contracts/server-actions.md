# Contracts: server actions (013)

The app uses Next.js Server Actions (no REST). Every action re-validates input with zod and checks the session.
Errors are `{ ok: false, error: string }` with the user-facing text below.

## Staff: designer revision upload — `createRevisionUpload` (work-actions.ts, changed)
Input `{ code, itemId?, fileName, mime, size }`.
- Article-wise request: `itemId` required and must be an article of the request → key
  `…/mockups/rev-N/<itemId>/<time>-<file>`. Legacy: no `itemId` (as today).
- Errors: "Choose the article for this picture." · "Files must be 100 MB or smaller."

## Staff: run a move — `runStaffAction` (unchanged signature; files carry `itemId`)
`files[]: DraftFile & { itemId?: string }`. For `submit` on an article-wise request the server runs
`validateRevisionFiles` → errors: "<Article>: add at least one picture." · "<Article> is approved; it needs no new
picture." · "Every picture must belong to an article."

## Customer: decide on an article — `decideArticle` (portal actions, new)
Input `{ code, itemId, decision: "approve" | "changes", note? }`.
- Only the request's owner, request `at = client`, `article_wise`, article open and undecided on `sent_rev`.
- Result `{ ok: true, data: { moved: "stay" | "approved" | "changes" } }`.
- Errors: "Write what to change." · "This article was already decided." · "This request was already moved. Refresh to
  see where it is."

## Admin: phone decision on an article — `adminDecideArticle` (work-actions.ts, new)
Same input and rules as `decideArticle`; history says "Recorded by Admin (customer said …)".

## Customer: order picks — `submitOrderRequest` (changed rule)
`picks[].categories[]` may be a subset (≥ 1) of the mockup's **approved** articles; each must be approved (or belong to
a legacy approved mockup). Order lines store `mockupCode` and `sourceItemId`.
- Errors: "Choose at least one approved article from <MR-…>." · "<Article> is not approved yet."

## Queries (read)
- `approvedMockups(customerId)`: mockups with ≥ 1 approved article, each with only its approved articles and each
  article's approved picture.
- `getRequest(code)`: items carry `approvedRev`, `approvedBy`, `decisionRev`, `changeNote`; revision files carry
  `itemId`.
