-- Article names repeat across categories (Baseball Jersey, Basketball Jersey), not within one (owner 2026-10-29).
ALTER TABLE "article" DROP CONSTRAINT "article_name_unique";--> statement-breakpoint
ALTER TABLE "article" ADD CONSTRAINT "article_category_name_unique" UNIQUE NULLS NOT DISTINCT("category_id","name");
