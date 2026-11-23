-- Styles get their own table (owner 2026-10-29): parts per style; mockup patterns and size specs are customer_doc rows with style_id, one main of each.
CREATE TABLE "style" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"article_id" uuid NOT NULL,
	"name" text NOT NULL,
	"part_ids" uuid[] DEFAULT '{}' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "style_article_name_unique" UNIQUE("article_id","name")
);
--> statement-breakpoint
ALTER TABLE "customer_doc" ADD COLUMN "style_id" uuid;--> statement-breakpoint
ALTER TABLE "customer_doc" ADD COLUMN "is_main" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "style" ADD CONSTRAINT "style_article_id_article_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."article"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_doc" ADD CONSTRAINT "customer_doc_style_id_style_id_fk" FOREIGN KEY ("style_id") REFERENCES "public"."style"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article" DROP COLUMN "part_ids";