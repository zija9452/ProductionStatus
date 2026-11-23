CREATE INDEX "shortfall_status_at_idx" ON "shortfall" USING btree ("status","at");--> statement-breakpoint
CREATE INDEX "shortfall_created_idx" ON "shortfall" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "shortfall_request_idx" ON "shortfall" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "shortfall_parent_idx" ON "shortfall" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "shortfall_history_shortfall_kind_idx" ON "shortfall_history" USING btree ("shortfall_id","kind");--> statement-breakpoint
CREATE INDEX "shortfall_piece_shortfall_idx" ON "shortfall_piece" USING btree ("shortfall_id");