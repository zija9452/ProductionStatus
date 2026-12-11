CREATE TABLE "garment_size" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "garment_size_name_unique" UNIQUE("name")
);
--> statement-breakpoint
-- Owner 2026-12-11: one size list for every style; start it with the sizes the styles already have, in their usual order.
INSERT INTO "garment_size" ("name", "sort_order")
SELECT "name", row_number() OVER (ORDER BY min("ord"), "name")
FROM (SELECT trim(u."name") AS "name", u."ord" FROM "style" s, unnest(s."sizes") WITH ORDINALITY AS u("name", "ord")) x
WHERE "name" <> ''
GROUP BY "name"
ON CONFLICT ("name") DO NOTHING;
