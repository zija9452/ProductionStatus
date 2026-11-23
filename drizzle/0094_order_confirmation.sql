CREATE TYPE "public"."confirmation_dir" AS ENUM('ask', 'answer');--> statement-breakpoint
CREATE TYPE "public"."confirmation_scope" AS ENUM('whole', 'pieces');--> statement-breakpoint
CREATE TYPE "public"."confirmation_status" AS ENUM('open', 'confirmed', 'cancelled');--> statement-breakpoint
CREATE TABLE "confirmation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"scope" "confirmation_scope" NOT NULL,
	"shortfall_id" uuid,
	"question" text NOT NULL,
	"files" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"holder" "holder" NOT NULL,
	"dir" "confirmation_dir" DEFAULT 'ask' NOT NULL,
	"answer" text DEFAULT '' NOT NULL,
	"answered_by" text,
	"answered_at" timestamp with time zone,
	"asked_by" text,
	"status" "confirmation_status" DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "request_message" ADD COLUMN "confirmation_id" uuid;--> statement-breakpoint
ALTER TABLE "shortfall" ADD COLUMN "kind" text DEFAULT 'shortfall' NOT NULL;--> statement-breakpoint
ALTER TABLE "confirmation" ADD CONSTRAINT "confirmation_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "confirmation" ADD CONSTRAINT "confirmation_shortfall_id_shortfall_id_fk" FOREIGN KEY ("shortfall_id") REFERENCES "public"."shortfall"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "confirmation" ADD CONSTRAINT "confirmation_answered_by_user_id_fk" FOREIGN KEY ("answered_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "confirmation" ADD CONSTRAINT "confirmation_asked_by_user_id_fk" FOREIGN KEY ("asked_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "confirmation_request_status_idx" ON "confirmation" USING btree ("request_id","status");--> statement-breakpoint
CREATE INDEX "confirmation_status_holder_idx" ON "confirmation" USING btree ("status","holder");--> statement-breakpoint
CREATE UNIQUE INDEX "confirmation_one_open_whole" ON "confirmation" USING btree ("request_id") WHERE "confirmation"."scope" = 'whole' and "confirmation"."status" = 'open';--> statement-breakpoint
ALTER TABLE "request_message" ADD CONSTRAINT "request_message_confirmation_id_confirmation_id_fk" FOREIGN KEY ("confirmation_id") REFERENCES "public"."confirmation"("id") ON DELETE set null ON UPDATE no action;