CREATE TABLE "order_estimate" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"order_code" text NOT NULL,
	"lines" jsonb NOT NULL,
	"rush" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"totals" jsonb NOT NULL,
	"unpriced" integer DEFAULT 0 NOT NULL,
	"invoice_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_estimate_order_code_unique" UNIQUE("order_code")
);
--> statement-breakpoint
ALTER TABLE "order_estimate" ADD CONSTRAINT "order_estimate_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "order_estimate_customer" ON "order_estimate" USING btree ("customer_id","created_at");