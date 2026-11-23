ALTER TABLE "admin_log" DROP CONSTRAINT "admin_log_actor_id_user_id_fk";
--> statement-breakpoint
ALTER TABLE "terms_version" DROP CONSTRAINT "terms_version_published_by_user_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_log" ADD CONSTRAINT "admin_log_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "terms_version" ADD CONSTRAINT "terms_version_published_by_user_id_fk" FOREIGN KEY ("published_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;