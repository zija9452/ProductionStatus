ALTER TABLE "size_chart" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "size_chart" CASCADE;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "customer_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "terms_version" ADD COLUMN "customer_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "terms_version" DROP CONSTRAINT "terms_version_pkey";--> statement-breakpoint
ALTER TABLE "terms_version" ADD CONSTRAINT "terms_version_customer_id_version_pk" PRIMARY KEY("customer_id","version");--> statement-breakpoint
ALTER TABLE "price_row" ADD CONSTRAINT "price_row_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "terms_version" ADD CONSTRAINT "terms_version_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;
