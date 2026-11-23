-- Articles get right sleeve, left sleeve and other descriptions / pictures (owner 2026-10-28).
ALTER TYPE "public"."request_file_side" ADD VALUE 'right';--> statement-breakpoint
ALTER TYPE "public"."request_file_side" ADD VALUE 'left';--> statement-breakpoint
ALTER TYPE "public"."request_file_side" ADD VALUE 'other';--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "right_desc" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "left_desc" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "other_desc" text DEFAULT '' NOT NULL;