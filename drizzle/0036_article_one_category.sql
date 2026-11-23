-- One Category per article, chosen first (owner 2026-10-29); no articles existed, so nothing to carry over.
ALTER TABLE "article" DROP COLUMN "category_ids";--> statement-breakpoint
ALTER TABLE "article" ADD COLUMN "category_id" uuid;--> statement-breakpoint
ALTER TABLE "article" ADD CONSTRAINT "article_category_id_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category"("id") ON DELETE set null ON UPDATE no action;
