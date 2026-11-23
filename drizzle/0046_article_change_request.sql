ALTER TABLE "request_item" ADD COLUMN "change_req_rev" integer;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "change_req_kind" text;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "change_req_note" text DEFAULT '' NOT NULL;