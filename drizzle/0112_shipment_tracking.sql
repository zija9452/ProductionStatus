ALTER TABLE "shipment" ADD COLUMN "track_status" text;--> statement-breakpoint
ALTER TABLE "shipment" ADD COLUMN "track_place" text;--> statement-breakpoint
ALTER TABLE "shipment" ADD COLUMN "track_event_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shipment" ADD COLUMN "track_eta" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shipment" ADD COLUMN "track_checked_at" timestamp with time zone;