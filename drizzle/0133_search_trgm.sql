-- Search boxes (owner 2026-12-11): trigram indexes need the pg_trgm extension (Neon has it).
CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE INDEX "customer_club_name_trgm" ON "customer" USING gin ("club_name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "request_code_trgm" ON "request" USING gin ("code" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "request_title_trgm" ON "request" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "request_item_category_name_trgm" ON "request_item" USING gin ("article_name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "shortfall_code_trgm" ON "shortfall" USING gin ("code" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "shortfall_article_trgm" ON "shortfall" USING gin ("article" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "invoice_code_trgm" ON "invoice" USING gin ("code" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "order_estimate_order_code_trgm" ON "order_estimate" USING gin ("order_code" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "payment_proof_reference_trgm" ON "payment_proof" USING gin ("reference" gin_trgm_ops);