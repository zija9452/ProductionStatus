ALTER TYPE "public"."request_file_scope" ADD VALUE 'artwork_part';--> statement-breakpoint
CREATE TABLE "order_artwork" (
	"request_id" uuid PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL,
	"updated_by" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "order_artwork" ADD CONSTRAINT "order_artwork_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD CONSTRAINT "order_artwork_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;