CREATE TABLE "garment_weight" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"style_id" uuid NOT NULL,
	"size" text NOT NULL,
	"grams" numeric(9, 2) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "garment_weight_style_size_unique" UNIQUE("style_id","size")
);
--> statement-breakpoint
ALTER TABLE "garment_weight" ADD CONSTRAINT "garment_weight_style_id_style_id_fk" FOREIGN KEY ("style_id") REFERENCES "public"."style"("id") ON DELETE cascade ON UPDATE no action;