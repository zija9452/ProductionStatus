CREATE INDEX "request_type_submitted_idx" ON "request" USING btree ("type","submitted_at");--> statement-breakpoint
CREATE INDEX "request_at_submitted_idx" ON "request" USING btree ("at","submitted_at");--> statement-breakpoint
CREATE INDEX "request_customer_submitted_idx" ON "request" USING btree ("customer_id","submitted_at");--> statement-breakpoint
CREATE INDEX "request_group_code_idx" ON "request" USING btree ("group_code");--> statement-breakpoint
CREATE INDEX "request_kit_with_idx" ON "request" USING btree ("kit_with");--> statement-breakpoint
CREATE INDEX "request_file_request_idx" ON "request_file" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "request_item_request_idx" ON "request_item" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "request_item_source_idx" ON "request_item" USING btree ("source_item_id");--> statement-breakpoint
CREATE INDEX "request_message_request_idx" ON "request_message" USING btree ("request_id");