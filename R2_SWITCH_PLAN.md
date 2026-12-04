# Cloudinary → Cloudflare R2 switch plan

**Decision (owner, 2026-12-04):** stay on Cloudinary for now. When Cloudinary usage reaches
**about 20 of the 25 free credits** (rolling 30 days, see the Cloudinary dashboard), switch to R2.
Check usage once a week.

**Why:** Cloudinary charges credits every time a picture is viewed (1 credit ≈ 1 GB viewed,
1 GB stored, or 1,000 transformations). R2 viewing/download is free; storage is $0.015/GB-month
after 10 GB free. Paid Cloudinary starts at $29/month (60 credits).

**Status (2026-12-04):** Cloudflare account created; $0 R2 subscription being confirmed.
Bucket, API token, CORS and env vars not done yet. Code waits until ~20 credits.

## Part 1: owner sets up R2 (about 15 minutes)

1. Log in at dash.cloudflare.com (a free account is fine).
2. Left menu → **R2 Object Storage**. Add a card or PayPal when asked and pick the free plan
   ($0; not charged while under 10 GB storage / 1M writes / 10M reads per month).
3. **Create bucket** → name e.g. `jns-portal-files`, location Automatic, class **Standard**.
   Leave public access **off** (the app uses short-lived signed links).
4. R2 → **Manage API tokens** → **Create API token** → permission **Object Read & Write**,
   only for that bucket. Copy **Access Key ID**, **Secret Access Key** and the **Account ID**
   (the secret is shown only once).
5. Bucket → **Settings → CORS**: allow the site's address (and http://localhost:3000 for dev),
   methods GET and PUT, header Content-Type.
6. Cloudflare → **Notifications**: add a billing/usage alert.
7. Put the keys in `.env.local` and in Vercel (never paste them in chat or commit them):
   `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`.

## Part 2: code (Claude builds; not started)

1. R2 adapter implementing `StorageProvider` (`src/lib/storage/provider.ts`, `"r2"` already in
   `ProviderName`); add the R2 env vars to `src/lib/env.ts`.
   - Note: R2 does not support browser POST-form uploads (S3 PostObject); uploads need a signed
     **PUT** URL, so `UploadTarget` (currently POST + fields) needs a method option. Verify
     against current R2 docs when building.
   - Pending-upload sweep (`pending` in the provider) needs an R2 version (e.g. a `pending/` prefix).
2. Routing (`src/lib/storage/routing.ts`): new uploads go to R2.
3. Copy script: for each DB file record with provider `cloudinary`, download → upload to R2 with
   the same key → set provider to `r2`. Old files keep working during the copy.
   The copy itself uses Cloudinary bandwidth credits, so start it before the 25 limit.
4. After checking pictures open from R2, delete them from Cloudinary.
