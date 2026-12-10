ALTER TABLE "customer" ADD COLUMN "rush_kind" text;--> statement-breakpoint
ALTER TABLE "customer" ADD COLUMN "rush_value" integer;--> statement-breakpoint
ALTER TABLE "customer" ADD COLUMN "rush_currency" text DEFAULT 'USD' NOT NULL;--> statement-breakpoint
ALTER TABLE "customer" ADD CONSTRAINT "customer_rush_currency" CHECK ("customer"."rush_currency" in ('USD', 'PKR'));--> statement-breakpoint
ALTER TABLE "customer" ADD CONSTRAINT "customer_rush" CHECK (("customer"."rush_kind" is null and "customer"."rush_value" is null) or ("customer"."rush_kind" in ('flat', 'percent') and "customer"."rush_value" > 0));