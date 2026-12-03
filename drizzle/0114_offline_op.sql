CREATE TABLE "offline_op" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"code" text NOT NULL,
	"expect_at" text NOT NULL,
	"outcome" text NOT NULL,
	"result" jsonb NOT NULL,
	"done_at" timestamp with time zone NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "offline_op" ADD CONSTRAINT "offline_op_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "offline_op_user_synced_idx" ON "offline_op" USING btree ("user_id","synced_at");