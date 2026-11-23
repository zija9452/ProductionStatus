-- Article-wise flow (owner 2026-10-28): each article has its own stage; requests list every stage they are at.

ALTER TABLE "request" ADD COLUMN "stages" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "request_history" ADD COLUMN "item_id" uuid;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "stage" text;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "stage_note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "stage_note_by" text;--> statement-breakpoint
ALTER TABLE "request_history" ADD CONSTRAINT "request_history_item_id_request_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."request_item"("id") ON DELETE set null ON UPDATE no action;