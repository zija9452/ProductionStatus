CREATE TABLE "order_material" (
	"request_id" uuid PRIMARY KEY NOT NULL,
	"lines" jsonb NOT NULL,
	"paper" jsonb,
	"fabric" jsonb,
	"redo" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"locked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "order_material" ADD CONSTRAINT "order_material_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;