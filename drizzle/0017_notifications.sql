CREATE TABLE "notification_read" (
	"user_id" text NOT NULL,
	"history_id" uuid NOT NULL,
	"read_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_read_user_id_history_id_pk" PRIMARY KEY("user_id","history_id")
);
--> statement-breakpoint
ALTER TABLE "notification_read" ADD CONSTRAINT "notification_read_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_read" ADD CONSTRAINT "notification_read_history_id_request_history_id_fk" FOREIGN KEY ("history_id") REFERENCES "public"."request_history"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "request_history_to_at_idx" ON "request_history" USING btree ("to_label","at");