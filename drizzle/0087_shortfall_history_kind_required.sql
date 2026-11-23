-- Any row the backfill (0086) could not name stays readable as 'other'.
UPDATE "shortfall_history" SET "kind" = 'other' WHERE "kind" IS NULL;--> statement-breakpoint
ALTER TABLE "shortfall_history" ALTER COLUMN "kind" SET NOT NULL;