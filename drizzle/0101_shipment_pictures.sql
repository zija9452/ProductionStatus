ALTER TYPE "public"."role" ADD VALUE 'shipment_photos';--> statement-breakpoint
ALTER TABLE "shipment" ADD COLUMN "photos_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shipment" ADD COLUMN "photos_by" text;--> statement-breakpoint
ALTER TABLE "shipment" ADD CONSTRAINT "shipment_photos_by_user_id_fk" FOREIGN KEY ("photos_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;