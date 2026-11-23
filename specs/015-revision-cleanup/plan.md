# Plan: Mockup revisions like test prints (owner 2026-11-11) — build on 2026-11-12

Status: **plan only, nothing built.** Owner: "sirf abhi ye plan bnao, kl dekhen ge ise."

## What is already done for test prints (2026-11-11, PHR 0362)

- Band on Camera's test print photos without a code: `J&S · OR-1006-1 · Test print Rev 3`.
- Office server: a folder per test print Rev the customer got (`test-print-rev-1`, `-2`, …); an internal redo
  (Checker / Incharge / Admin back before the customer) replaces that Rev's folder. Full order files: `print-files`,
  replaced.
- No file record of internal redos; only the number: "sent back N times in all" on the staff test print card (Sent back
  rows until the customer's test print approval). Orders after approval have no backs, only shortfalls (separate).

## Owner's ask for mockups

1. **Remove the code** (`#K7Q4`) from the mockup band. Band becomes `J&S · MR-1003 · A1 · Rev 2`.
2. **Internal backs overwrite**: Incharge / Admin ↩ before the customer sees it → the designer's new pictures replace
   that article's pictures of the current customer Rev, in the cloud too (no unnecessary storage).
3. **Keep only what the customer got**: Rev 1, 2, 3… (one per customer round) stay in cloud and DB.
4. **Only a count of backs**: "sent back N times in all" per article (like test prints), no picture history of
   internal rounds.

## Today's mockup model (to change)

- Every designer submit = new request `rev` (`mockup_rev` files with `rev = nextRev`, folder `mockups/rev-<n>`).
- Versions 1 / 1.1 / 1.2 / 2.2: whole number = customer rounds, point = team redos (`articleVersion`).
- "Earlier revisions" lists every revision, team redos too; the band shows staff the exact version (2.2) + `#ref`.

## Proposed design

- **Version = customer round only** (1, 2, 3). Staff no longer see 1.1 / 1.2; a "sent back N times" count instead.
- **On a designer submit after an internal back** (no customer answer since the last sent Rev):
  - delete that article's `mockup_rev` rows of the unsent revision(s) since the last customer-sent Rev, and the
    Cloudinary objects (provider `delete`), then insert the new pictures;
  - keep `rev` numbering internal but show only the customer round.
- **Band**: `stampLabel(code, article, rev)` without `revRef`; customer and staff see the same whole number.
- **Count**: per article, "Sent back"/"Changes to designer" history rows not followed by a customer send; total shown
  on the article card (and maybe the list).
- **History rows stay** (who sent back, notes) — only pictures are replaced.

## Risks / decisions for tomorrow

- Deleting cloud files is not reversible: only delete unsent internal pictures, never anything the customer was sent
  or an article approved / ordered from.
- Chats show pictures of internal rounds (Incharge ↔ designer). After overwrite those chat pictures go too — OK?
- Existing data: old mockups keep their 1.1 / 2.2 pictures (no backfill), or clean them once? Ask owner.
- `#ref` was added 2026-11-10 to find a forwarded picture; without it the MR + A + Rev on the band still finds it.

## Files likely touched

`src/lib/domain/rev-stamp.ts`, `src/lib/domain/articles.ts` (versions), `src/lib/requests/workflow.ts` (submit:
replace unsent pictures + cloud delete), `src/lib/requests/queries.ts` (bandUrl), `src/components/requests/ArticleRevisions.tsx`
(history list, count), `src/lib/storage/*` (delete), tests in `tests/unit/articles*.test.ts`.
