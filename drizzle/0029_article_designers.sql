-- 013: each article can have its own designer; Incharge <-> designer chats are per designer (peer_id).
ALTER TABLE "request_history" ADD COLUMN "peer_id" text;--> statement-breakpoint
ALTER TABLE "request_item" ADD COLUMN "designer_id" text;--> statement-breakpoint
ALTER TABLE "request_message" ADD COLUMN "peer_id" text;--> statement-breakpoint
ALTER TABLE "request_history" ADD CONSTRAINT "request_history_peer_id_user_id_fk" FOREIGN KEY ("peer_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_designer_id_user_id_fk" FOREIGN KEY ("designer_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_message" ADD CONSTRAINT "request_message_peer_id_user_id_fk" FOREIGN KEY ("peer_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;