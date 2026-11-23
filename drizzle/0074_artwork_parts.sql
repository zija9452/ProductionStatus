CREATE TABLE "order_artwork_part" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"file_id" uuid,
	"scale" real,
	"x" integer,
	"y" integer,
	CONSTRAINT "order_artwork_part_position" UNIQUE("request_id","position"),
	CONSTRAINT "order_artwork_part_scale" CHECK ("order_artwork_part"."scale" is null or ("order_artwork_part"."scale" >= 0.2 and "order_artwork_part"."scale" <= 1))
);
--> statement-breakpoint
ALTER TABLE "order_artwork" ALTER COLUMN "data" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "date" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "customer" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "fabric" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "order_no" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "order_name" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "style" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "machine" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "instructions" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork" ADD COLUMN "notes_layout" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "order_artwork_part" ADD CONSTRAINT "order_artwork_part_request_id_order_artwork_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."order_artwork"("request_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_artwork_part" ADD CONSTRAINT "order_artwork_part_file_id_request_file_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."request_file"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Move the saved artworks out of the old JSON column (owner 2026-11-17: parts in their own table).
UPDATE "order_artwork" SET
	"date" = coalesce("data"->'header'->>'date', ''),
	"customer" = coalesce("data"->'header'->>'customer', ''),
	"fabric" = coalesce("data"->'header'->>'fabric', ''),
	"order_no" = coalesce("data"->'header'->>'orderNo', ''),
	"order_name" = coalesce("data"->'header'->>'orderName', ''),
	"style" = coalesce("data"->'header'->>'style', ''),
	"machine" = coalesce("data"->'header'->>'machine', ''),
	"instructions" = coalesce("data"->'instructions', '[]'::jsonb),
	"notes_layout" = coalesce("data"->'notesLayout', '{}'::jsonb)
WHERE "data" IS NOT NULL;--> statement-breakpoint
INSERT INTO "order_artwork_part" ("request_id", "position", "name", "file_id", "scale", "x", "y")
SELECT a."request_id", p.ord - 1, p.v->>'name', f."id", (p.v->>'scale')::real, (p.v->>'x')::integer, (p.v->>'y')::integer
FROM "order_artwork" a
CROSS JOIN LATERAL jsonb_array_elements(coalesce(a."data"->'parts', '[]'::jsonb)) WITH ORDINALITY AS p(v, ord)
LEFT JOIN "request_file" f ON f."id"::text = p.v->>'fileId';
