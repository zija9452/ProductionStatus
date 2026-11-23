ALTER TABLE "request_history" ADD COLUMN "kind" text;--> statement-breakpoint
ALTER TABLE "request_history" ADD COLUMN "data" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
CREATE INDEX "request_history_request_kind_idx" ON "request_history" USING btree ("request_id","kind");