ALTER TABLE "price_row" ADD COLUMN "kind" text DEFAULT 'single' NOT NULL;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "product_1_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "style_1_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "fabric_1" text NOT NULL;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "product_2_id" uuid;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "style_2_id" uuid;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "fabric_2" text;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "price" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "price_row" ADD COLUMN "size_prices" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "price_row" ADD CONSTRAINT "price_row_product_1_id_article_id_fk" FOREIGN KEY ("product_1_id") REFERENCES "public"."article"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_row" ADD CONSTRAINT "price_row_style_1_id_style_id_fk" FOREIGN KEY ("style_1_id") REFERENCES "public"."style"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_row" ADD CONSTRAINT "price_row_product_2_id_article_id_fk" FOREIGN KEY ("product_2_id") REFERENCES "public"."article"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_row" ADD CONSTRAINT "price_row_style_2_id_style_id_fk" FOREIGN KEY ("style_2_id") REFERENCES "public"."style"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "price_row_customer_idx" ON "price_row" USING btree ("customer_id");--> statement-breakpoint
ALTER TABLE "price_row" ADD CONSTRAINT "price_row_kind" CHECK ("price_row"."kind" in ('single', 'kit'));--> statement-breakpoint
ALTER TABLE "price_row" ADD CONSTRAINT "price_row_kit_pair" CHECK (("price_row"."kind" = 'kit') = ("price_row"."product_2_id" is not null and "price_row"."style_2_id" is not null and "price_row"."fabric_2" is not null));