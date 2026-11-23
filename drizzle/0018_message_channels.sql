CREATE TYPE "public"."message_channel" AS ENUM('customer', 'admin_incharge', 'incharge_designer');--> statement-breakpoint
ALTER TABLE "request_message" ADD COLUMN "channel" "message_channel" DEFAULT 'customer' NOT NULL;--> statement-breakpoint
-- Old staff-only notes become the Admin <-> Incharge chat.
UPDATE "request_message" SET "channel" = 'admin_incharge' WHERE "from" = 'internal';
