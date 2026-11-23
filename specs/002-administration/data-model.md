# Data Model: 002 Administration

| Table | Fields | Rules |
|---|---|---|
| category | id uuid, name text unique, active bool, sortOrder int, defaultRoute route(printing\|cutting), timestamps | name 1–60, case-insensitive unique |
| fabric | id uuid, name text unique, active bool, sortOrder int, timestamps | name 1–60 |
| size_chart | id uuid, name text unique, note text, provider text, fileKey text, fileName text, mime text, size int, active bool, sortOrder int, timestamps | PDF/image, ≤ 20 MB |
| price_row | id uuid, categoryId → category, fabricName text, price1 int, price2 int, price3 int, sortOrder int, timestamps | prices ≥ 0 whole Rs; bands 1–49 / 50–199 / 200+ |
| terms_version | version int PK, body text, publishedBy → user, publishedAt | version = max + 1; body non-empty |
| admin_log | id uuid, actorId → user, entity text, entityId text, action text, detail jsonb, at | append-only |

Existing `user` (001): `mustChangePassword` stays false (owner: no forced change). Staff are never deleted.

Seed (`npm run seed:catalog`, idempotent): categories Jersey, Tank Top, Hoodie, Shorts, Tracksuit, Polo,
Jacket, Compression Shirt, Socks (all printing); fabrics Dri-fit 140gsm, Micro mesh, Light mesh, Heavy Lycra
fleece, Polyzone, Fleece 320gsm, Not sure, suggest one; terms v1 = prototype text.
