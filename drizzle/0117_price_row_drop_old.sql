ALTER TABLE "price_row" DROP CONSTRAINT "price_row_article_id_article_id_fk";
--> statement-breakpoint
ALTER TABLE "price_row" DROP COLUMN "article_id";--> statement-breakpoint
ALTER TABLE "price_row" DROP COLUMN "fabric_name";--> statement-breakpoint
ALTER TABLE "price_row" DROP COLUMN "price_1";--> statement-breakpoint
ALTER TABLE "price_row" DROP COLUMN "price_2";--> statement-breakpoint
ALTER TABLE "price_row" DROP COLUMN "price_3";--> statement-breakpoint
ALTER TABLE "price_row" DROP COLUMN "sort_order";