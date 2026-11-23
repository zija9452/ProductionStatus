-- Company Terms & conditions every customer without own terms sees; requests record whose version they accepted (owner 2026-10-27).

CREATE TABLE "company_terms" (
	"version" integer PRIMARY KEY NOT NULL,
	"body" text NOT NULL,
	"published_by" text,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request" ADD COLUMN "terms_company" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "company_terms" ADD CONSTRAINT "company_terms_published_by_user_id_fk" FOREIGN KEY ("published_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;