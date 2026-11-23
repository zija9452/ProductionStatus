CREATE TABLE "employee" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"stage" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "employee_stage_name_unique" UNIQUE("stage","name")
);
--> statement-breakpoint
CREATE TABLE "print_option" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "print_option_kind_name_unique" UNIQUE("kind","name")
);
--> statement-breakpoint
CREATE TABLE "print_run" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"machine" text NOT NULL,
	"machine_no" integer,
	"operator" text NOT NULL,
	"print_size" text,
	"size_unit" text,
	"ink" text NOT NULL,
	"paper_brand" text NOT NULL,
	"paper_size" text NOT NULL,
	"paper_gsm" text NOT NULL,
	"test_print" boolean DEFAULT false NOT NULL,
	"actor_id" text,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "machine" ADD COLUMN "units" integer DEFAULT 4 NOT NULL;--> statement-breakpoint
ALTER TABLE "print_run" ADD CONSTRAINT "print_run_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "print_run" ADD CONSTRAINT "print_run_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
INSERT INTO "employee" ("name", "stage", "sort_order") VALUES ('OWAIS', 'printing', 1), ('Zohaib Ahmed', 'printing', 2), ('LAREEB ABID', 'printing', 3), ('MUHAMMAD HAMMAD', 'printing', 4), ('Touseef', 'printing', 5) ON CONFLICT DO NOTHING;--> statement-breakpoint
INSERT INTO "print_option" ("kind", "name", "sort_order") VALUES
 ('ink', 'SHAHID (CMYK)', 1), ('ink', 'SIALKOT (Fluorescent)', 2), ('ink', 'ZOHAIB (DTF)', 3), ('ink', 'J-NEXT (CMYK)', 4),
 ('paper_brand', 'SEEING', 1), ('paper_brand', 'AMIR', 2),
 ('paper_size', '60X200', 1), ('paper_size', '60X300', 2), ('paper_size', '60X400', 3), ('paper_size', '60X500', 4),
 ('paper_size', '64X200', 5), ('paper_size', '64X300', 6), ('paper_size', '64X400', 7), ('paper_size', '64X500', 8),
 ('paper_gsm', '30 GSM', 1), ('paper_gsm', '35 GSM', 2), ('paper_gsm', '40 GSM', 3), ('paper_gsm', '50 GSM', 4),
 ('paper_gsm', '55 GSM', 5), ('paper_gsm', '60 GSM', 6), ('paper_gsm', '70 GSM', 7)
ON CONFLICT DO NOTHING;
