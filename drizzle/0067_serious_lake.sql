CREATE TABLE "employee_department" (
	"key" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"built_in" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "employee_department_name_unique" UNIQUE("name")
);
--> statement-breakpoint
INSERT INTO "employee_department" ("key", "name", "built_in", "sort_order") VALUES
  ('designing', 'Designing', true, 1), ('printing', 'Printing', true, 2), ('transfer', 'Transfer', true, 3),
  ('cutting', 'Cutting', true, 4), ('received', 'Receiving', true, 5), ('stitching', 'Stitching', true, 6),
  ('finishing', 'Finishing', true, 7), ('packing', 'Packed', true, 8), ('shipment', 'Shipment', true, 9)
ON CONFLICT ("key") DO NOTHING;
