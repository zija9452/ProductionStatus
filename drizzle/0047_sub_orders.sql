ALTER TYPE "public"."holder" ADD VALUE 'hold';--> statement-breakpoint
ALTER TYPE "public"."holder" ADD VALUE 'cancelled';--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "order_group" uuid;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "group_code" text;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "part_no" integer;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "hold_item_id" uuid;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "packed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_hold_item_id_request_item_id_fk" FOREIGN KEY ("hold_item_id") REFERENCES "public"."request_item"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "request_order_group_idx" ON "request" USING btree ("order_group");--> statement-breakpoint
CREATE INDEX "request_hold_item_idx" ON "request" USING btree ("hold_item_id");