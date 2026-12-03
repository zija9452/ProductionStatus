# Data model: Offline sync (019)

## Server (Neon, migration `0114_offline_op` via `npm run db:generate`)

### `offline_op` — one row per action sent from a device (exactly-once ledger)

| column | type | rules |
|---|---|---|
| `id` | uuid PK | made on the device (`crypto.randomUUID()`); the idempotency key |
| `user_id` | text FK → user.id | who pressed it; must equal the session user at sync |
| `kind` | text | phase 1: `complete_stage`, `complete_shortfall`, `report_shortfall` (enum grows per phase) |
| `code` | text | order code |
| `expect_at` | text | stage the device saw |
| `outcome` | text | `applied` \| `already_done` \| `refused` |
| `result` | jsonb | `{ ok: boolean, message?: string, reason?: RefuseReason }` returned to the device |
| `done_at` | timestamptz | time pressed on the device (not trusted for ordering on the server, shown in history) |
| `synced_at` | timestamptz default now() | |

Index: `(user_id, synced_at desc)` for Admin's "last sync per account" (FR-030).
Rule: inserted **in the same transaction** as the order change (or the history note when not applied).
Retention: keep 90 days (cleanup job later; tiny rows).

`RefuseReason` = `"shortfall_open" | "taken_back" | "moved" | "not_found" | "invalid"`.

### `request_history` (existing) — new note text only, no column change
- Applied offline: action as today + note line `Done offline at 10:32 · synced 11:05`.
- Already done by colleague: kind `stage_completed_dup` *(not a move)*, note `Already completed by <name> · offline at 10:32` + form text.
- Refused: kind `offline_not_applied`, note `<Stage> completed offline at 10:10 · not applied, <reason>` + form text.
  Shown as a grey history row (not red: nothing was sent back, Constitution V not triggered).

## Device (Dexie database `jns-offline`, version 1, one per browser profile)

### `meta` (single row, key `"owner"`)
| field | note |
|---|---|
| `userHash` | hash of the signed-in user id; a different hash at start → wipe everything (FR-010) |
| `lastSyncAt` | for "Last sync: x ago" |
| `lastWarmAt` | when pages were last refreshed |
| `schema` | data version; bump wipes the copy (pending list is migrated, never dropped silently) |

### `outbox` — the pending list
| field | type | note |
|---|---|---|
| `id` | string (uuid) PK | = `offline_op.id` |
| `seq` | number, index | increasing per device; send order |
| `group` | string, index | `<order code>#<n>`: the order's actions that are applied all-or-nothing (research R11c) |
| `userHash` | string, index | owner check |
| `kind` | `complete_stage` \| `complete_shortfall` \| `report_shortfall` | |
| `code` | string, index | order code (overlay hides this order from the list) |
| `expectAt` | Stage | |
| `note` | string | |
| `form` | object? | Printing / Transfer / Finishing form, as typed; zod-validated before saving |
| `doneAt` | ISO string | |
| `state` | `waiting` \| `sending` \| `done` \| `attention` | index |
| `tries` | number | for backoff |
| `nextTryAt` | number (ms) | |
| `message` | string? | server text for `done` (e.g. "Already completed by Ali") or `attention` |

State machine (pure, `lib/domain/outbox.ts`, unit-tested):
```
waiting ──send──► sending ──ok──────────► done ──(24 h or dismiss)──► removed
   ▲                 │──network/5xx────► waiting (tries+1, nextTryAt = backoff)
   │                 │──401────────────► waiting (paused until same user signs in)
   │                 └──refused (4xx)──► attention ──dismiss──► removed
   └── app start: any `sending` older than 60 s → waiting (crash recovery)
```

### `forms` — form lists needed offline
| field | note |
|---|---|
| `key` PK | e.g. `shortfall:<order code>`, `print-lists`, `transfer-lists` |
| `data` | what `shortfallFormData` / print / transfer list loaders return today |
| `savedAt` | |

### `orders` — Admin only: summary of every order for offline search (FR-004a)
| field | note |
|---|---|
| `code` PK | |
| `customer`, `article`, `at`, `type`, `deadline`, `createdAt`, `updatedAt` | text only, no prices / phones |
Estimate ≈ 300 bytes per order (1,000 orders ≈ 0.3 MB). Refresh: `updated_at > lastOrdersSync`; removal by comparing codes.

### `details` — order details for offline viewing
| field | note |
|---|---|
| `code` PK | |
| `data` | the `StaffDetail` the screen already uses (no secrets, see research R9) |
| `savedAt` | |
Kept for: every order in the account's work page; plus the last 50 opened elsewhere (LRU).

## Service worker caches (Serwist), per user hash
| cache | content | strategy |
|---|---|---|
| precache (versioned) | `/_next/static/**`, icons, offline fallback page | precache, old versions removed on activate |
| `pages-<hash>` | HTML of the account's staff pages (not administration/reports) | network-first (3 s timeout) → cache |
| — | `/api/sync/*`, Server Actions, auth | network only, never cached |
