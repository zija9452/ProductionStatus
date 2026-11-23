ALTER TABLE "print_run" ADD COLUMN "shortfall_id" uuid;--> statement-breakpoint
ALTER TABLE "transfer_run" ADD COLUMN "shortfall_id" uuid;--> statement-breakpoint
ALTER TABLE "print_run" ADD CONSTRAINT "print_run_shortfall_id_shortfall_id_fk" FOREIGN KEY ("shortfall_id") REFERENCES "public"."shortfall"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfer_run" ADD CONSTRAINT "transfer_run_shortfall_id_shortfall_id_fk" FOREIGN KEY ("shortfall_id") REFERENCES "public"."shortfall"("id") ON DELETE cascade ON UPDATE no action;