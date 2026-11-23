CREATE TABLE "shortfall_reason" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dept" text NOT NULL,
	"text" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shortfall_reason_dept_text_unique" UNIQUE("dept","text")
);
--> statement-breakpoint
ALTER TABLE "shortfall" ADD COLUMN "reason" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "shortfall" ADD COLUMN "reason_id" uuid;--> statement-breakpoint
ALTER TABLE "shortfall" ADD CONSTRAINT "shortfall_reason_id_shortfall_reason_id_fk" FOREIGN KEY ("reason_id") REFERENCES "public"."shortfall_reason"("id") ON DELETE set null ON UPDATE no action;