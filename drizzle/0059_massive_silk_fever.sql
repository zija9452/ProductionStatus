CREATE TABLE "machine" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "machine_name_unique" UNIQUE("name")
);
--> statement-breakpoint
INSERT INTO "machine" ("name", "sort_order") VALUES ('Mimaki 2-Head', 1), ('Mimaki 2-Head (Neon Yellow)', 2), ('Grando 2Pass', 3), ('Mimaki', 4) ON CONFLICT ("name") DO NOTHING;
