# ADR-0002: File Storage Architecture

> **Scope**: Document decision clusters, not individual technology choices.

- **Status:** Accepted
- **Date:** 2026-10-20
- **Feature:** 001-foundation-auth-shells (enablers; used by 003–010)
- **Context:** The app runs on Vercel, which cannot carry large uploads (100 MB target) and cannot
  reach the office LAN. Customers are outside the office and must see their files and the mockup
  images. Print files are large, internal-only, and the owner wants them on the office file share
  `\\srv-1\F` in an Incharge → Designer → Customer → request folder tree. The office machine cannot
  stay on 24/7, so no public file server or tunnel. Storage will grow; the owner wants to move
  cloud files from Cloudinary to Cloudflare R2 later with little effort.

## Decision

- **Abstraction:** `lib/storage` with a `StorageProvider` interface (`createUpload`,
  `getDownloadUrl`, `delete`); DB stores `provider + key + metadata`, never provider URLs.
- **Routing in one place:** `lib/storage/routing.ts` maps scope → provider(s):
  customer files → Cloudinary (+ copy to share); mockup images → Cloudinary + share; print files,
  zips, shortfall fixes → share only.
- **Cloud provider now:** Cloudinary signed direct uploads (resource_type auto/raw), private
  delivery via signed expiring URLs issued after a permission check. **Later:** R2 adapter
  (S3 presigned URLs) + `STORAGE_PROVIDER` env + one-off copy script.
- **Office share:** browser-side `ShareProvider` using the File System Access API (Chrome/Edge);
  staff pick `\\srv-1\F\JNS Portal` once per laptop; handle kept in IndexedDB; folder layout built
  only by `share-paths.ts`; unreachable share → uploads queue in the offline outbox.
- **Risk control:** office-share spike page in feature 001 to prove UNC picking (fallback: mapped
  drive letter) before features depend on it.

## Consequences

### Positive

- Vercel never carries file bytes; large files and office-only files stay off the cloud.
- Switching Cloudinary → R2 touches one adapter, one env var and a copy script; no feature code.
- Office folders are human-browsable in the agreed tree, usable outside the app.
- No always-on server, domain or tunnel to run.

### Negative

- Print files are only reachable inside the office network and only in Chrome/Edge.
- A per-session browser permission prompt for the folder; one-time folder pick per laptop.
- Two copies (cloud + share) for customer files and mockups must stay consistent.
- Server cannot verify share writes; the browser reports results (trust in staff clients).
- Spike may fail on UNC paths, requiring a mapped drive on every laptop.

## Alternatives Considered

- **Everything in Cloudinary:** simplest, but free plan file-size limits and cost at volume;
  owner wants print files on the office share.
- **Self-hosted file service on the office server + Cloudflare Tunnel/domain:** server must run
  24/7 and setup is long; rejected by the owner.
- **Cloudflare R2 now:** cheaper at scale but needs a card on file; deferred, kept as the next
  adapter.
- **Uploads through Vercel functions:** body size limits and cost; rejected.

## References

- Feature Spec: specs/001-foundation-auth-shells/spec.md
- Implementation Plan: specs/001-foundation-auth-shells/plan.md (research R10, Complexity Tracking)
- Related ADRs: ADR-0001
- Evaluator Evidence: history/prompts/001-foundation-auth-shells/0004-identity-and-storage-adrs.misc.prompt.md
