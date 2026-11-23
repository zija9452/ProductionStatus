CREATE TYPE "public"."customer_doc_kind" AS ENUM('size_chart', 'spec');--> statement-breakpoint
CREATE TABLE "customer_doc" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"kind" "customer_doc_kind" NOT NULL,
	"name" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"provider" text,
	"file_key" text,
	"file_name" text,
	"mime" text,
	"size" integer,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customer_doc_name" UNIQUE("customer_id","kind","name")
);
--> statement-breakpoint
ALTER TABLE "customer_doc" ADD CONSTRAINT "customer_doc_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;