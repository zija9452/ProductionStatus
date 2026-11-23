CREATE TYPE "public"."message_from" AS ENUM('admin', 'customer', 'system');--> statement-breakpoint
CREATE TABLE "request_message" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"from" "message_from" NOT NULL,
	"text" text NOT NULL,
	"author_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "pending_rev" integer;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "sent_rev" integer;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "open_message" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "request_message" ADD CONSTRAINT "request_message_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_message" ADD CONSTRAINT "request_message_author_id_user_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;