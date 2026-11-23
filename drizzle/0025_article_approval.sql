-- Feature 013: article-wise mockup approval (flag on new requests, approval state per article, order line → its article).

ALTER TABLE "request" ADD COLUMN "article_wise" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "approved_rev" integer;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "approved_by" text;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "decision_rev" integer;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "change_note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "source_item_id" uuid;--> statement-breakpoint
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_source_item_id_request_item_id_fk" FOREIGN KEY ("source_item_id") REFERENCES "public"."request_item"("id") ON DELETE set null ON UPDATE no action;