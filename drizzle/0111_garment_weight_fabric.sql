-- Owner 2026-11-28: weights are per fabric now; an old weight has no fabric, so it is removed (re-type it per fabric).
DELETE FROM "garment_weight";--> statement-breakpoint
ALTER TABLE "garment_weight" DROP CONSTRAINT "garment_weight_style_size_unique";--> statement-breakpoint
ALTER TABLE "garment_weight" ADD COLUMN "fabric_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "garment_weight" ADD CONSTRAINT "garment_weight_fabric_id_fabric_id_fk" FOREIGN KEY ("fabric_id") REFERENCES "public"."fabric"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "garment_weight" ADD CONSTRAINT "garment_weight_style_fabric_size_unique" UNIQUE("style_id","fabric_id","size");