CREATE TYPE "public"."request_file_side" AS ENUM('ideal', 'front', 'back');--> statement-breakpoint
CREATE TABLE "sport" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sport_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "category" DROP CONSTRAINT "category_name_unique";--> statement-breakpoint
ALTER TABLE "customer_doc" DROP CONSTRAINT "customer_doc_name";--> statement-breakpoint
ALTER TABLE "customer_doc" ALTER COLUMN "customer_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "category" ADD COLUMN "sport_id" uuid;--> statement-breakpoint
-- Existing products move under the general sport "Teamwear" (spec 011), then the column becomes required.
INSERT INTO "sport" ("name", "sort_order") VALUES ('Teamwear', 100) ON CONFLICT ("name") DO NOTHING;--> statement-breakpoint
UPDATE "category" SET "sport_id" = (SELECT "id" FROM "sport" WHERE "name" = 'Teamwear') WHERE "sport_id" IS NULL;--> statement-breakpoint
ALTER TABLE "category" ALTER COLUMN "sport_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "category" ADD COLUMN "neck_styles" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "customer_doc" ADD COLUMN "category_id" uuid;--> statement-breakpoint
ALTER TABLE "customer_doc" ADD COLUMN "chart" jsonb;--> statement-breakpoint
ALTER TABLE "request_file" ADD COLUMN "side" "request_file_side";--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "neck_style" text;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "front_desc" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "back_desc" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "same_as" uuid;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "size_chart_doc_id" uuid;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "pattern_doc_id" uuid;--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_sport_id_sport_id_fk" FOREIGN KEY ("sport_id") REFERENCES "public"."sport"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_doc" ADD CONSTRAINT "customer_doc_category_id_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_same_as_request_item_id_fk" FOREIGN KEY ("same_as") REFERENCES "public"."request_item"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_size_chart_doc_id_customer_doc_id_fk" FOREIGN KEY ("size_chart_doc_id") REFERENCES "public"."customer_doc"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_pattern_doc_id_customer_doc_id_fk" FOREIGN KEY ("pattern_doc_id") REFERENCES "public"."customer_doc"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_sport_name" UNIQUE("sport_id","name");--> statement-breakpoint
ALTER TABLE "customer_doc" ADD CONSTRAINT "customer_doc_name" UNIQUE NULLS NOT DISTINCT("customer_id","kind","name");