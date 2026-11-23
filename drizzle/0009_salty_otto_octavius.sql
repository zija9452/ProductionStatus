ALTER TABLE "customer_doc" ALTER COLUMN "kind" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."customer_doc_kind";--> statement-breakpoint
CREATE TYPE "public"."customer_doc_kind" AS ENUM('size_chart', 'mockup_pattern', 'pattern');--> statement-breakpoint
ALTER TABLE "customer_doc" ALTER COLUMN "kind" SET DATA TYPE "public"."customer_doc_kind" USING "kind"::"public"."customer_doc_kind";