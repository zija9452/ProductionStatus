ALTER TYPE "public"."message_channel" ADD VALUE 'admin_designer';--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "admin_waiting" text[] DEFAULT '{}' NOT NULL;