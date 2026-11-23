CREATE TYPE "public"."sheet_mode" AS ENUM('sheet', 'sizes');--> statement-breakpoint
CREATE TABLE "order_sheet" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"mockup_code" text NOT NULL,
	"sheet_no" integer NOT NULL,
	"mode" "sheet_mode" NOT NULL,
	"file_name" text,
	"headers" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sizes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	CONSTRAINT "order_sheet_no" UNIQUE("request_id","mockup_code","sheet_no")
);
--> statement-breakpoint
CREATE TABLE "order_sheet_row" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sheet_id" uuid NOT NULL,
	"row_no" integer NOT NULL,
	"data" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "mockup_code" text;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "sheet_no" integer;--> statement-breakpoint
ALTER TABLE "order_sheet" ADD CONSTRAINT "order_sheet_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_sheet_row" ADD CONSTRAINT "order_sheet_row_sheet_id_order_sheet_id_fk" FOREIGN KEY ("sheet_id") REFERENCES "public"."order_sheet"("id") ON DELETE cascade ON UPDATE no action;