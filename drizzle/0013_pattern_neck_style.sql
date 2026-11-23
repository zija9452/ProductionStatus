ALTER TABLE "customer_doc" ADD COLUMN "neck_style" text;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "size_chart_doc_ids" uuid[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
-- Keep the chart already stored on items (spec 011: an item now keeps every chart it was sent with).
UPDATE "request_item" SET "size_chart_doc_ids" = ARRAY["size_chart_doc_id"] WHERE "size_chart_doc_id" IS NOT NULL;
