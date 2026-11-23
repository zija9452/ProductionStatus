ALTER TABLE "shortfall_history" ADD COLUMN "kind" text;--> statement-breakpoint
ALTER TABLE "shortfall_history" ADD COLUMN "data" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
-- Typed shortfall history (owner 2026-11-17): rows written before get their kind and facts from their text, once.
UPDATE "shortfall_history" SET
  "kind" = CASE
    WHEN "action" = 'Shortfall reported' THEN 'reported'
    WHEN "action" LIKE 'Merged with %' THEN 'merged'
    WHEN "action" ~ '^Shortfall \S+ merged$' THEN 'child_merged'
    WHEN "action" LIKE 'Moved to %' OR "action" ~ '^\d+ pcs moved to ' THEN 'moved'
    WHEN "action" LIKE 'Assigned to %' THEN 'assigned'
    WHEN "action" = 'File fixed' THEN 'file_fixed'
    WHEN "action" = 'Sent back' THEN 'sent_back'
    WHEN "action" = 'Approved by Incharge' THEN 'approved_by_incharge'
    WHEN "action" ~ '^(Printing|Transfer|Cutting|Receiving|Stitching|Finishing|Packed) completed$' THEN 'stage_completed'
    WHEN "action" = 'Cancelled' THEN 'cancelled'
  END,
  "data" = CASE
    WHEN "action" ~ '^(Printing|Transfer|Cutting|Receiving|Stitching|Finishing|Packed) completed$' THEN jsonb_build_object('stage',
      CASE split_part("action", ' ', 1) WHEN 'Receiving' THEN 'received' WHEN 'Packed' THEN 'packing' ELSE lower(split_part("action", ' ', 1)) END)
    WHEN "action" LIKE 'Merged with %' THEN jsonb_build_object('code', substring("action" from 13))
    WHEN "action" ~ '^Shortfall \S+ merged$' THEN jsonb_build_object('code', split_part("action", ' ', 2))
    WHEN "action" LIKE 'Moved to %' THEN jsonb_build_object('code', substring("action" from 10))
    WHEN "action" ~ '^\d+ pcs moved to ' THEN jsonb_build_object('code', regexp_replace("action", '^\d+ pcs moved to ', ''), 'qty', split_part("action", ' ', 1)::int)
    ELSE '{}'::jsonb
  END;
