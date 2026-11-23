CREATE TYPE "public"."shortfall_status" AS ENUM('open', 'merged', 'cancelled', 'moved');--> statement-breakpoint
CREATE SEQUENCE "public"."shortfall_code_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "shortfall" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"request_id" uuid NOT NULL,
	"parent_id" uuid,
	"item_id" uuid,
	"article" text NOT NULL,
	"size" text NOT NULL,
	"part" text NOT NULL,
	"qty" integer NOT NULL,
	"found_at" "holder" NOT NULL,
	"at" "holder" NOT NULL,
	"mistake_dept" text NOT NULL,
	"mistake_user_id" text,
	"mistake_name" text,
	"designer_id" text,
	"note" text DEFAULT '' NOT NULL,
	"status" "shortfall_status" DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"closed_at" timestamp with time zone,
	CONSTRAINT "shortfall_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "shortfall_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shortfall_id" uuid NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"from_label" text NOT NULL,
	"to_label" text NOT NULL,
	"action" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"actor_id" text
);
--> statement-breakpoint
CREATE TABLE "shortfall_piece" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shortfall_id" uuid NOT NULL,
	"label" text NOT NULL,
	"qty" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "shortfall" ADD CONSTRAINT "shortfall_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortfall" ADD CONSTRAINT "shortfall_parent_id_shortfall_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shortfall"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortfall" ADD CONSTRAINT "shortfall_item_id_request_item_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."request_item"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortfall" ADD CONSTRAINT "shortfall_mistake_user_id_user_id_fk" FOREIGN KEY ("mistake_user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortfall" ADD CONSTRAINT "shortfall_designer_id_user_id_fk" FOREIGN KEY ("designer_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortfall_history" ADD CONSTRAINT "shortfall_history_shortfall_id_shortfall_id_fk" FOREIGN KEY ("shortfall_id") REFERENCES "public"."shortfall"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortfall_history" ADD CONSTRAINT "shortfall_history_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortfall_piece" ADD CONSTRAINT "shortfall_piece_shortfall_id_shortfall_id_fk" FOREIGN KEY ("shortfall_id") REFERENCES "public"."shortfall"("id") ON DELETE cascade ON UPDATE no action;