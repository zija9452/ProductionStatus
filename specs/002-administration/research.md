# Research: 002 Administration

- **Cloudinary without SDK** — Decision: signed direct upload via REST (`timestamp`, `public_id`, `folder`
  signed with SHA-1 of sorted params + API secret); `resource_type=auto` so PDFs and images work.
  Rationale: owner wants no unnecessary packages. Alternative: `cloudinary` npm SDK (rejected: extra dependency).
- **Last-admin race** — Decision: one conditional UPDATE that only applies when another active admin remains.
  Alternative: read-then-write (race between two admins).
- **Dev storage** — Decision: `.data/uploads` adapter with HMAC-signed upload/download routes, refused in
  production. Alternative: wait for Cloudinary keys (blocks testing).
- **Admin sections routing** — Decision: `/app/administration/[section]` with a fixed section list, access
  via `canAccess`. Alternative: query params (harder to guard and link).
- **Terms versions** — Decision: append-only table; latest = max(version). Requests (003+) store the version.
