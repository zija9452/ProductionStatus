ALTER TABLE "request" ADD COLUMN "kit_with" uuid;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "kit_decided" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_kit_with_request_id_fk" FOREIGN KEY ("kit_with") REFERENCES "public"."request"("id") ON DELETE set null ON UPDATE no action;