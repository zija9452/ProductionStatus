-- Rows written before kinds existed and not filled by the backfill script (scripts: history-kind backfill) count as 'other'.
UPDATE "request_history" SET "kind" = 'other' WHERE "kind" IS NULL;--> statement-breakpoint
ALTER TABLE "request_history" ALTER COLUMN "kind" SET NOT NULL;