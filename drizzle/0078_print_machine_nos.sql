ALTER TABLE "print_run" ADD COLUMN "machine_nos" integer[] DEFAULT '{}'::integer[] NOT NULL;--> statement-breakpoint
-- One machine number before 2026-11-17: kept as a one-number list.
UPDATE "print_run" SET "machine_nos" = ARRAY["machine_no"] WHERE "machine_no" IS NOT NULL;
