-- No sports (owner 2026-10-27): products are one flat list with unique names.
ALTER TABLE "category" DROP CONSTRAINT "category_sport_name";--> statement-breakpoint
ALTER TABLE "category" DROP CONSTRAINT "category_sport_id_sport_id_fk";--> statement-breakpoint
ALTER TABLE "category" DROP COLUMN "sport_id";--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_name_unique" UNIQUE("name");--> statement-breakpoint
DROP TABLE "sport";
