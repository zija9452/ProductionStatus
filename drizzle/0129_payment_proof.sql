CREATE TABLE "payment_proof" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"currency" text NOT NULL,
	"amount" integer NOT NULL,
	"paid_on" date NOT NULL,
	"method" text NOT NULL,
	"reference" text NOT NULL,
	"invoices" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"note" text,
	"file_provider" text NOT NULL,
	"file_key" text NOT NULL,
	"file_name" text NOT NULL,
	"file_mime" text,
	"file_size" bigint,
	"status" text DEFAULT 'review' NOT NULL,
	"received" integer,
	"reason" text,
	"sent_by" text,
	"decided_by" text,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_proof_currency" CHECK ("payment_proof"."currency" in ('USD', 'PKR')),
	CONSTRAINT "payment_proof_amount" CHECK ("payment_proof"."amount" > 0),
	CONSTRAINT "payment_proof_status" CHECK ("payment_proof"."status" in ('review', 'received', 'rejected'))
);
--> statement-breakpoint
ALTER TABLE "payment" ADD COLUMN "reference" text;--> statement-breakpoint
ALTER TABLE "payment" ADD COLUMN "proof_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_proof" ADD CONSTRAINT "payment_proof_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_proof" ADD CONSTRAINT "payment_proof_sent_by_user_id_fk" FOREIGN KEY ("sent_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_proof" ADD CONSTRAINT "payment_proof_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_proof_customer_idx" ON "payment_proof" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "payment_proof_status_idx" ON "payment_proof" USING btree ("status","created_at");--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_proof_id_payment_proof_id_fk" FOREIGN KEY ("proof_id") REFERENCES "public"."payment_proof"("id") ON DELETE set null ON UPDATE no action;