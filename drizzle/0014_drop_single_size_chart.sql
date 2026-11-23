ALTER TABLE "request_item" DROP CONSTRAINT "request_item_size_chart_doc_id_customer_doc_id_fk";
--> statement-breakpoint
ALTER TABLE "request_item" DROP COLUMN "size_chart_doc_id";