CREATE SEQUENCE "public"."shipment_code_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1001 CACHE 1;--> statement-breakpoint
CREATE TABLE "courier" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "courier_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "shipment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"customer_id" uuid NOT NULL,
	"date" date NOT NULL,
	"courier" text NOT NULL,
	"tracking_no" text NOT NULL,
	"box_no" integer,
	"weight" numeric(10, 2),
	"photo" jsonb,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shipment_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "shipment_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shipment_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"qty" integer NOT NULL,
	"partial" boolean DEFAULT false NOT NULL,
	CONSTRAINT "shipment_item_part" UNIQUE("shipment_id","request_id"),
	CONSTRAINT "shipment_item_qty_pos" CHECK ("shipment_item"."qty" > 0)
);
--> statement-breakpoint
ALTER TABLE "shipment" ADD CONSTRAINT "shipment_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipment" ADD CONSTRAINT "shipment_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipment_item" ADD CONSTRAINT "shipment_item_shipment_id_shipment_id_fk" FOREIGN KEY ("shipment_id") REFERENCES "public"."shipment"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipment_item" ADD CONSTRAINT "shipment_item_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "shipment_customer_idx" ON "shipment" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "shipment_item_request_idx" ON "shipment_item" USING btree ("request_id");