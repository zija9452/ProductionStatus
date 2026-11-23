CREATE TABLE "transfer_run" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"shrinked" boolean NOT NULL,
	"tp_checked" boolean NOT NULL,
	"temperature" text NOT NULL,
	"speed" text NOT NULL,
	"machine" text NOT NULL,
	"test_print" boolean DEFAULT false NOT NULL,
	"actor_id" text,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "transfer_run" ADD CONSTRAINT "transfer_run_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer_run" ADD CONSTRAINT "transfer_run_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
INSERT INTO "print_option" ("kind", "name", "sort_order") VALUES
 ('transfer_temp', '200', 1), ('transfer_temp', '220', 2), ('transfer_temp', '240', 3), ('transfer_temp', '250', 4), ('transfer_temp', '260', 5),
 ('transfer_speed', '10', 1), ('transfer_speed', '12', 2), ('transfer_speed', '14', 3), ('transfer_speed', '16', 4), ('transfer_speed', '18', 5), ('transfer_speed', '20', 6),
 ('transfer_machine', 'Old Machine', 1), ('transfer_machine', 'New Machine', 2)
ON CONFLICT DO NOTHING;
