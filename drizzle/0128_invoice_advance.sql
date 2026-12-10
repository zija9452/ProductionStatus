ALTER TABLE "invoice" ADD COLUMN "advance" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_advance" CHECK ("invoice"."advance" >= 0);