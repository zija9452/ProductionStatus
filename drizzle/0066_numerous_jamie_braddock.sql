ALTER TABLE "request" ADD COLUMN "compensation" text DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "discount_type" text;--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "discount" numeric(12, 2);