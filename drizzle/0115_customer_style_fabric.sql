CREATE TABLE "customer_fabric" (
	"customer_id" uuid NOT NULL,
	"fabric_id" uuid NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customer_fabric_customer_id_fabric_id_pk" PRIMARY KEY("customer_id","fabric_id")
);
--> statement-breakpoint
CREATE TABLE "customer_style" (
	"customer_id" uuid NOT NULL,
	"style_id" uuid NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customer_style_customer_id_style_id_pk" PRIMARY KEY("customer_id","style_id")
);
--> statement-breakpoint
ALTER TABLE "customer_fabric" ADD CONSTRAINT "customer_fabric_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_fabric" ADD CONSTRAINT "customer_fabric_fabric_id_fabric_id_fk" FOREIGN KEY ("fabric_id") REFERENCES "public"."fabric"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_style" ADD CONSTRAINT "customer_style_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_style" ADD CONSTRAINT "customer_style_style_id_style_id_fk" FOREIGN KEY ("style_id") REFERENCES "public"."style"("id") ON DELETE cascade ON UPDATE no action;