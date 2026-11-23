CREATE TABLE "paper_gsm" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"size_id" uuid NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "paper_gsm_size_name_unique" UNIQUE("size_id","name")
);
--> statement-breakpoint
CREATE TABLE "paper_size" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"brand_id" uuid NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "paper_size_brand_name_unique" UNIQUE("brand_id","name")
);
--> statement-breakpoint
ALTER TABLE "paper_gsm" ADD CONSTRAINT "paper_gsm_size_id_paper_size_id_fk" FOREIGN KEY ("size_id") REFERENCES "public"."paper_size"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paper_size" ADD CONSTRAINT "paper_size_brand_id_print_option_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."print_option"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Paper sizes and GSM are per brand now (owner 2026-11-17); the old separate lists go (test data, owner said yes).
DELETE FROM "print_option" WHERE "kind" IN ('paper_size', 'paper_gsm');
