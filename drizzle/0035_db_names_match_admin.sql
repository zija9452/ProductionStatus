-- Database names match the Admin tabs (owner 2026-10-29): articles are `article`, categories are `category`.
ALTER TABLE "category" RENAME TO "article";--> statement-breakpoint
ALTER INDEX "category_pkey" RENAME TO "article_pkey";--> statement-breakpoint
ALTER TABLE "article" RENAME CONSTRAINT "category_name_unique" TO "article_name_unique";--> statement-breakpoint
ALTER TABLE "article" RENAME COLUMN "group_ids" TO "category_ids";--> statement-breakpoint
ALTER TABLE "article_group" RENAME TO "category";--> statement-breakpoint
ALTER INDEX "article_group_pkey" RENAME TO "category_pkey";--> statement-breakpoint
ALTER TABLE "category" RENAME CONSTRAINT "article_group_name_unique" TO "category_name_unique";--> statement-breakpoint
ALTER TABLE "customer_doc" RENAME COLUMN "category_id" TO "article_id";--> statement-breakpoint
ALTER TABLE "customer_doc" RENAME CONSTRAINT "customer_doc_category_id_category_id_fk" TO "customer_doc_article_id_article_id_fk";--> statement-breakpoint
ALTER TABLE "price_row" RENAME COLUMN "category_id" TO "article_id";--> statement-breakpoint
ALTER TABLE "price_row" RENAME CONSTRAINT "price_row_category_id_category_id_fk" TO "price_row_article_id_article_id_fk";--> statement-breakpoint
ALTER TABLE "request_item" RENAME COLUMN "category_id" TO "article_id";--> statement-breakpoint
ALTER TABLE "request_item" RENAME COLUMN "category_name" TO "article_name";--> statement-breakpoint
ALTER TABLE "request_item" RENAME CONSTRAINT "request_item_category_id_category_id_fk" TO "request_item_article_id_article_id_fk";
