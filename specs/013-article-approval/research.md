# Research: Article-wise mockup approval (013)

All unknowns resolved from the code as it is (branch `013-article-approval`, commit `403f6b3`).

## R1. Which requests use the new flow?
- **Decision**: a new column `request.article_wise boolean default false`; the mockup submit sets it to `true`.
  Every request already in the database keeps `false` and the whole-request flow (FR-013).
- **Rationale**: one explicit flag is easy to test and to read in every check; nothing is guessed from files.
- **Alternatives**: infer from revision files having an `item_id` (breaks for a request whose first revision is not
  sent yet); a cut-off date (fragile, timezone issues).

## R2. Revision pictures per article
- **Decision**: reuse `request_file.item_id` (column exists, unused for `mockup_rev`). Designer uploads carry the item
  id; the server checks the item belongs to the request.
- **Rationale**: no new table; legacy revision files simply have `item_id = null`.
- **Alternatives**: a `revision_picture` table (duplicates request_file).

## R3. Article state and decisions
- **Decision**: new columns on `request_item`:
  `approved_rev int null` (revision the article was approved in; null = open),
  `approved_by text null` (`customer` | `admin`),
  `decision_rev int null` + `change_note text default ''` (the customer's "Request changes" on the sent revision).
  A decision is pending for an open article while `decision_rev <> request.sent_rev`.
- **Rationale**: the state is per article and small; history rows keep the full trail (who, when, note).
- **Alternatives**: a decisions table (more joins for no new need; history already records each decision).

## R4. When does the request move?
- **Decision**: pure domain function `planArticleDecision(items, sentRev, itemId, decision, note)` returns the item
  update and, when it was the last open article to decide, the request move: `done` (every article approved) or
  `admin` ("Customer requested changes", `customerChanges + 1`). Otherwise the request stays with the customer.
- **Rationale**: Workflow Integrity (constitution IV): state changes only through `lib/domain`, tested with Vitest.

## R5. Designer submit rule
- **Decision**: pure `validateRevisionFiles(items, files)`: every open article ≥ 1 file with its `itemId`; no file for
  an approved article; no file without an article (article-wise requests only).
- **Rationale**: FR-002/FR-003; same rule on the client (disable Submit) and server.

## R6. Incharge review and Admin send
- **Decision**: unchanged actions (`approve`, `back`, `send`); only the views group the pictures by article.
  Admin's `admin_approve` stays for legacy requests; article-wise requests use per-article phone decisions.

## R7. Orders from approved articles
- **Decision**: `approvedMockups()` returns, per mockup, only approved articles (article-wise) or all articles (legacy
  approved mockups), and includes article-wise mockups that are not fully approved yet. The order wizard lets the
  customer tick which of a mockup's approved articles to order (≥ 1). New column `request_item.source_item_id uuid null`
  on order lines → the mockup article, so Filing / production show its approved picture (`mockup_rev`, `item_id`,
  `rev = approved_rev`).
- **Rationale**: keeps today's order draft shape (picks per mockup code) and `mockupCode`; adds the article link.
- **Alternatives**: one pick per article (bigger change to the order wizard and sheets).

## R8. Notifications and inbox
- **Decision**: the final move writes one history row, e.g. "Customer approved 2 · changes on 1"; each decision also
  writes its own row ("Approved Jersey · Home (Rev 1)"). Inbox reason "Customer wants changes" keeps working from the
  final row; the customer bell rings on send as today.
