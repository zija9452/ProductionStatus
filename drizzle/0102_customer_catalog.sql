CREATE TABLE "panel_size" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"style_id" uuid NOT NULL,
	"panel" text NOT NULL,
	"size" text NOT NULL,
	"width_m" numeric(6, 3),
	"height_m" numeric(6, 3),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "panel_size_style_panel_size_unique" UNIQUE("style_id","panel","size")
);
--> statement-breakpoint
ALTER TABLE "category" DROP CONSTRAINT "category_name_unique";--> statement-breakpoint
ALTER TABLE "fabric" DROP CONSTRAINT "fabric_name_unique";--> statement-breakpoint
ALTER TABLE "category" ADD COLUMN "customer_id" uuid;--> statement-breakpoint
ALTER TABLE "article" ADD COLUMN "customer_id" uuid;--> statement-breakpoint
ALTER TABLE "fabric" ADD COLUMN "gsm" integer;--> statement-breakpoint
ALTER TABLE "fabric" ADD COLUMN "customer_id" uuid;--> statement-breakpoint
ALTER TABLE "style" ADD COLUMN "sizes" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "panel_size" ADD CONSTRAINT "panel_size_style_id_style_id_fk" FOREIGN KEY ("style_id") REFERENCES "public"."style"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article" ADD CONSTRAINT "article_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fabric" ADD CONSTRAINT "fabric_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_owner_name_unique" UNIQUE NULLS NOT DISTINCT("customer_id","name");--> statement-breakpoint
ALTER TABLE "fabric" ADD CONSTRAINT "fabric_owner_name_unique" UNIQUE NULLS NOT DISTINCT("customer_id","name");