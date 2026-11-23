CREATE TYPE "public"."request_file_scope" AS ENUM('design', 'item', 'mockup_rev', 'print_rev', 'reply');--> statement-breakpoint
CREATE TYPE "public"."holder" AS ENUM('admin', 'incharge', 'designer', 'client', 'client_q', 'done', 'printing', 'transfer', 'cutting', 'stitching', 'finishing', 'packing');--> statement-breakpoint
CREATE TYPE "public"."order_kind" AS ENUM('new', 'addon');--> statement-breakpoint
CREATE TYPE "public"."request_type" AS ENUM('mockup', 'order');--> statement-breakpoint
CREATE SEQUENCE "public"."mockup_code_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1001 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."order_code_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 2001 CACHE 1;--> statement-breakpoint
CREATE TABLE "request" (
	"id" uuid PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"type" "request_type" NOT NULL,
	"kind" "order_kind",
	"customer_id" uuid NOT NULL,
	"title" text NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"needed_by" date,
	"at" "holder" DEFAULT 'admin' NOT NULL,
	"designer_id" text,
	"rev" integer DEFAULT 0 NOT NULL,
	"backs" integer DEFAULT 0 NOT NULL,
	"customer_changes" integer DEFAULT 0 NOT NULL,
	"started" boolean DEFAULT false NOT NULL,
	"locked" boolean DEFAULT true NOT NULL,
	"parent_codes" text[] DEFAULT '{}' NOT NULL,
	"terms_version" integer,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "request_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "request_design" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"key" integer NOT NULL,
	"label" text DEFAULT '' NOT NULL,
	CONSTRAINT "request_design_key" UNIQUE("request_id","key")
);
--> statement-breakpoint
CREATE TABLE "request_file" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"scope" "request_file_scope" NOT NULL,
	"design_key" integer,
	"item_id" uuid,
	"rev" integer,
	"provider" text NOT NULL,
	"key" text NOT NULL,
	"name" text NOT NULL,
	"mime" text DEFAULT '' NOT NULL,
	"size" integer NOT NULL,
	"uploaded_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "request_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"from_label" text NOT NULL,
	"to_label" text NOT NULL,
	"action" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"rev" integer DEFAULT 0 NOT NULL,
	"actor_id" text
);
--> statement-breakpoint
CREATE TABLE "request_item" (
	"id" uuid PRIMARY KEY NOT NULL,
	"request_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"category_id" uuid,
	"category_name" text NOT NULL,
	"design_key" integer NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"fabric" text,
	"route" "route",
	"sizes" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request" ADD CONSTRAINT "request_designer_id_user_id_fk" FOREIGN KEY ("designer_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_design" ADD CONSTRAINT "request_design_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_file" ADD CONSTRAINT "request_file_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_file" ADD CONSTRAINT "request_file_item_id_request_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."request_item"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_file" ADD CONSTRAINT "request_file_uploaded_by_user_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_history" ADD CONSTRAINT "request_history_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_history" ADD CONSTRAINT "request_history_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_category_id_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category"("id") ON DELETE set null ON UPDATE no action;