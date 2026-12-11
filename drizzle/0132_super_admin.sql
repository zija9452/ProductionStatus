ALTER TABLE "user" ADD COLUMN "super_admin" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Owner 2026-12-11: today's Admins are the Super Admins (nobody loses Administration).
UPDATE "user" SET "super_admin" = true WHERE 'admin'::role = ANY("roles");
